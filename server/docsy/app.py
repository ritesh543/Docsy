from contextlib import asynccontextmanager, suppress
import asyncio
from dataclasses import dataclass
import re
from typing import Annotated, Literal
from urllib.parse import urlsplit

from fastapi import Depends, FastAPI, Header, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator
from starlette.concurrency import run_in_threadpool

from .ai import Provider, ProviderError, ResponseStore, XasriProvider, verify_result
from .config import SERVER, Settings
from .store import Store, StoreError

PlanKey = Literal["free", "plus", "pro", "business"]
Placement = Literal["home", "tools", "result"]
Operation = Literal["question", "summary", "translate"]


class StrictBody(BaseModel):
    model_config = ConfigDict(extra="forbid", hide_input_in_errors=True)


class Credentials(StrictBody):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize(cls, value):
        email = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+", email):
            raise ValueError("Enter a valid email address.")
        return email


class Excerpt(StrictBody):
    page: int = Field(ge=1, le=300)
    text: str = Field(min_length=1, max_length=50_000)


class Document(StrictBody):
    label: str = Field(pattern=r"^Document [1-5]$")
    pages: list[Excerpt] = Field(max_length=24)


class AIInput(StrictBody):
    operation: Operation
    query: str = Field(default="", max_length=2000)
    consent: Literal[True]
    documents: list[Document] = Field(min_length=1, max_length=5)

    @model_validator(mode="after")
    def validate_contents(self):
        total = sum(len(page.text) for document in self.documents for page in document.pages)
        if not 0 < total <= 50_000 or not any(page.text.strip() for document in self.documents for page in document.pages):
            raise ValueError("Select between 1 and 50,000 characters of document text.")
        if self.operation == "question" and not self.query.strip():
            raise ValueError("Enter a question.")
        for document in self.documents:
            pages = [page.page for page in document.pages]
            if len(set(pages)) != len(pages):
                raise ValueError("Each source page must appear once.")
        return self


class Grant(StrictBody):
    plan: PlanKey
    credits: int = Field(ge=0, le=100_000)


class PlanUpdate(StrictBody):
    monthly: str = Field(min_length=1, max_length=40)
    yearly: str = Field(min_length=1, max_length=40)
    credits: int = Field(ge=0, le=100_000)
    file_limit: int = Field(ge=1, le=500)
    storage_gb: int = Field(ge=0, le=5_000)


class Cost(StrictBody):
    credits: int = Field(ge=1, le=1000)


class Sponsor(StrictBody):
    id: str | None = Field(default=None, pattern=r"^[0-9a-f]{32}$")
    placement: Placement
    brand: str = Field(min_length=1, max_length=60)
    headline: str = Field(min_length=1, max_length=100)
    description: str = Field(max_length=160)
    cta: str = Field(min_length=1, max_length=30)
    url: str = Field(max_length=2000)
    enabled: bool

    @field_validator("url")
    @classmethod
    def https_link(cls, value):
        url = urlsplit(value)
        if url.scheme != "https" or not url.hostname or url.username or url.password or any(char.isspace() for char in value):
            raise ValueError("Use an HTTPS link without credentials.")
        return value


@dataclass(frozen=True)
class Session:
    account: str
    role: str
    token: str


class BodyLimit:
    def __init__(self, app, limit=350_000):
        self.app = app
        self.limit = limit

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["method"] not in {"POST", "PUT", "PATCH"}:
            await self.app(scope, receive, send)
            return
        body = bytearray()
        try:
            async with asyncio.timeout(12):
                while True:
                    part = await receive()
                    if part["type"] == "http.disconnect":
                        return
                    body.extend(part.get("body", b""))
                    if len(body) > self.limit:
                        await JSONResponse({"detail": "The request is too large."}, 413)(scope, receive, send)
                        return
                    if not part.get("more_body", False):
                        break
        except TimeoutError:
            await JSONResponse({"detail": "The request timed out."}, 408)(scope, receive, send)
            return

        async def received():
            if body:
                data = bytes(body)
                body.clear()
                return {"type": "http.request", "body": data, "more_body": False}
            return {"type": "http.request", "body": b"", "more_body": False}

        await self.app(scope, received, send)


def create_app(settings: Settings | None = None, provider: Provider | None = None) -> FastAPI:
    settings = settings or Settings.environment()
    store = Store(settings.database)
    results = ResponseStore(settings.response_key)
    ai = provider or (XasriProvider(settings) if settings.xasri_endpoint else None)

    async def cleanup():
        while True:
            await asyncio.sleep(30)
            await run_in_threadpool(store.purge_expired)

    @asynccontextmanager
    async def lifespan(_):
        store.migrate()
        store.purge_expired()
        task = asyncio.create_task(cleanup())
        try:
            yield
        finally:
            task.cancel()
            with suppress(asyncio.CancelledError):
                await task

    app = FastAPI(title="Docsy API", version="0.1.0", lifespan=lifespan, docs_url="/api/docs",
                  openapi_url="/api/openapi.json", redoc_url=None)
    app.state.store = store
    app.add_middleware(BodyLimit)
    app.add_middleware(CORSMiddleware, allow_origins=list(settings.client_origins), allow_methods=["GET", "POST", "PUT", "DELETE"],
                       allow_headers=["Authorization", "Content-Type", "Idempotency-Key"], allow_credentials=False)

    @app.middleware("http")
    async def security_headers(request, call_next):
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        if request.url.path.startswith("/admin"):
            response.headers["Content-Security-Policy"] = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
        return response

    @app.exception_handler(StoreError)
    async def store_failure(_, error):
        return JSONResponse({"detail": error.detail}, status_code=error.status)

    @app.exception_handler(RequestValidationError)
    async def validation_failure(_, error):
        errors = error.errors()
        if errors and str(errors[0].get("msg", "")).startswith("Value error, "):
            message = errors[0]["msg"].removeprefix("Value error, ")
        else:
            location = errors[0].get("loc", ()) if errors else ()
            field = location[-1] if location and isinstance(location[-1], str) else "request"
            message = "Check the " + (field if field in {"email", "password", "plan", "placement", "operation", "query", "consent", "documents", "credits"} else "request") + " field."
        return JSONResponse({"detail": message}, status_code=422)

    def session(authorization: Annotated[str | None, Header()] = None) -> Session:
        value = authorization or ""
        if not re.fullmatch(r"Bearer [A-Za-z0-9_-]{43}", value):
            raise HTTPException(401, "Sign in to continue.", headers={"WWW-Authenticate": "Bearer"})
        token = value.split()[1]
        account, role = store.authenticated(token)
        return Session(account, role, token)

    def admin(user: Session = Depends(session)) -> Session:
        if user.role != "admin":
            raise HTTPException(403, "An administrator account is required.")
        return user

    def request_ip(request: Request) -> str:
        return request.client.host if request.client else "unknown"

    def signed_in(account_id):
        return {"token": store.start_session(account_id), "account": store.account(account_id)}

    @app.get("/health")
    def health():
        return {"status": "ready", "xasri_ai_configured": ai is not None}

    @app.get("/v1/plans")
    def plans():
        return {"plans": store.plans(), "ai_costs": store.costs(), "xasri_ai_configured": ai is not None}

    @app.post("/v1/accounts", status_code=201)
    def signup(payload: Credentials, request: Request):
        store.rate_limit("signup:" + request_ip(request), 8, 60)
        if len(payload.password) < 12:
            raise HTTPException(422, "Choose a password with at least 12 characters.")
        return signed_in(store.create(payload.email, payload.password))

    @app.post("/v1/session")
    def login(payload: Credentials, request: Request):
        store.rate_limit("login:" + request_ip(request), 15, 60)
        return signed_in(store.verify(payload.email, payload.password))

    @app.get("/v1/me")
    def profile(user: Session = Depends(session)):
        return store.account(user.account)

    @app.delete("/v1/session", status_code=204)
    def logout(user: Session = Depends(session)):
        store.stop_session(user.token)
        return Response(status_code=204)

    @app.get("/v1/credits/history")
    def history(user: Session = Depends(session)):
        return {"items": store.history(user.account)}

    @app.get("/v1/sponsor")
    def sponsor(placement: Placement, user: Session = Depends(session)):
        return {"campaign": store.sponsor(user.account, placement)}

    @app.post("/v1/ai")
    async def process(
        data: AIInput, user: Session = Depends(session),
        key: str = Header(alias="Idempotency-Key", min_length=12, max_length=80, pattern=r"^[A-Za-z0-9_-]+$"),
    ):
        if ai is None:
            raise HTTPException(503, "The XASRI AI provider is unavailable on this server.")
        await run_in_threadpool(store.rate_limit, "ai:" + user.account, 12, 60)
        fingerprint = results.fingerprint(data.model_dump_json().encode())
        cost, cached = await run_in_threadpool(store.reserve, user.account, key, fingerprint, data.operation)
        if cached:
            try:
                answer = results.decrypt(user.account, key, cached)
            except ProviderError as error:
                raise HTTPException(409, str(error)) from error
        else:
            documents = [document.model_dump() for document in data.documents]
            try:
                async with asyncio.timeout(60):
                    raw = await ai.respond(data.operation, data.query, documents)
                answer = verify_result(raw, documents)
                encrypted = results.encrypt(user.account, key, answer)
                await run_in_threadpool(store.finish, user.account, key, encrypted)
            except asyncio.CancelledError:
                await asyncio.shield(run_in_threadpool(store.finish, user.account, key, None))
                raise
            except (ProviderError, TimeoutError) as error:
                await run_in_threadpool(store.finish, user.account, key, None)
                raise HTTPException(502, "XASRI AI could not complete the operation. Reserved credits were restored.") from error
            except Exception:
                await run_in_threadpool(store.finish, user.account, key, None)
                raise
        account = await run_in_threadpool(store.account, user.account)
        return answer | {"cost": cost, "remaining": account["remaining"]}

    @app.get("/v1/admin/overview")
    def admin_overview(_: Session = Depends(admin)):
        return store.overview() | {"plans": store.plans(), "costs": store.costs()}

    @app.post("/v1/admin/accounts/{account}/grant", status_code=204)
    def admin_grant(account: str, data: Grant, user: Session = Depends(admin)):
        store.grant(user.account, account, data.plan, data.credits)
        return Response(status_code=204)

    @app.put("/v1/admin/plans/{plan}", status_code=204)
    def admin_plan(plan: PlanKey, data: PlanUpdate, user: Session = Depends(admin)):
        store.update_plan(user.account, plan, data.model_dump())
        return Response(status_code=204)

    @app.put("/v1/admin/costs/{operation}", status_code=204)
    def admin_cost(operation: Operation, data: Cost, user: Session = Depends(admin)):
        store.set_cost(user.account, operation, data.credits)
        return Response(status_code=204)

    @app.put("/v1/admin/sponsors")
    def admin_sponsor(data: Sponsor, user: Session = Depends(admin)):
        return {"id": store.save_sponsor(user.account, data.model_dump())}

    @app.get("/admin", include_in_schema=False)
    def dashboard():
        return FileResponse(SERVER / "admin/index.html")

    @app.get("/admin/{resource}", include_in_schema=False)
    def admin_asset(resource: Literal["dashboard.css", "dashboard.js"]):
        return FileResponse(SERVER / "admin" / resource)

    return app


app = create_app()
