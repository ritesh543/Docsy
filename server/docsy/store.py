"""Server-owned sessions, entitlements and transactional AI credits."""
from contextlib import contextmanager
from datetime import datetime, UTC
from hashlib import sha256, scrypt
from hmac import compare_digest
from pathlib import Path
import secrets
import sqlite3
import time
from uuid import uuid4

from .config import SERVER

SESSION_TTL = 8 * 3600
RESERVATION_TTL = 180
RESPONSE_TTL = 900


class StoreError(Exception):
    def __init__(self, status: int, detail: str):
        self.status = status
        self.detail = detail
        super().__init__(detail)


def now() -> int:
    return int(time.time())


def utc_month() -> str:
    return datetime.now(UTC).strftime("%Y-%m")


def password_hash(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    encoded = scrypt(password.encode(), salt=bytes.fromhex(salt), n=2**15, r=8, p=1, maxmem=64 * 1024 * 1024)
    return salt + ":" + encoded.hex()


def token_hash(token: str) -> str:
    return sha256(token.encode()).hexdigest()


class Store:
    def __init__(self, database: Path):
        self.database = database

    def migrate(self) -> None:
        self.database.parent.mkdir(parents=True, mode=0o700, exist_ok=True)
        self.database.touch(mode=0o600, exist_ok=True)
        with self.connection() as db:
            db.execute("PRAGMA journal_mode=WAL")
            version = db.execute("PRAGMA user_version").fetchone()[0]
            for migration in sorted((SERVER / "migrations").glob("*.sql")):
                number = int(migration.name.split("_", 1)[0])
                if number > version:
                    db.executescript(f"BEGIN EXCLUSIVE;\n{migration.read_text()}\nPRAGMA user_version={number};\nCOMMIT;")

    @contextmanager
    def connection(self, write: bool = False):
        connection = sqlite3.connect(self.database, timeout=8, isolation_level=None)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys=ON")
        try:
            if write:
                connection.execute("BEGIN IMMEDIATE")
            yield connection
            if write:
                connection.commit()
        except BaseException:
            if write:
                connection.rollback()
            raise
        finally:
            connection.close()

    def plans(self) -> list[dict]:
        with self.connection() as db:
            return [dict(row) | {"ads": bool(row["ads"])} for row in db.execute("SELECT * FROM plans ORDER BY rowid")]

    def costs(self) -> dict:
        with self.connection() as db:
            return dict(db.execute("SELECT operation,credits FROM ai_costs").fetchall())

    def rate_limit(self, bucket: str, limit: int, seconds: int) -> None:
        time_now = now()
        start = time_now // seconds * seconds
        with self.connection(write=True) as db:
            db.execute("DELETE FROM rate_limits WHERE window_start < ?", (time_now - 3600,))
            amount = db.execute(
                """INSERT INTO rate_limits VALUES(?,?,1)
                   ON CONFLICT(bucket,window_start) DO UPDATE SET requests=requests+1 RETURNING requests""",
                (bucket, start),
            ).fetchone()[0]
        if amount > limit:
            raise StoreError(429, "Too many requests. Try again shortly.")

    def create(self, email: str, password: str, role: str = "member") -> str:
        account = uuid4().hex
        encoded = password_hash(password)
        try:
            with self.connection(write=True) as db:
                db.execute(
                    "INSERT INTO users(id,email,password_hash,role,created) VALUES(?,?,?,?,?)",
                    (account, email, encoded, role, now()),
                )
        except sqlite3.IntegrityError as error:
            raise StoreError(409, "An account already uses that address.") from error
        return account

    def verify(self, email: str, password: str) -> str:
        with self.connection() as db:
            row = db.execute("SELECT id,password_hash FROM users WHERE email=?", (email,)).fetchone()
        stored = row["password_hash"] if row else "00" * 16 + ":" + "00" * 64
        actual = password_hash(password, stored.split(":", 1)[0])
        if not row or not compare_digest(stored, actual):
            raise StoreError(401, "Email or password was incorrect.")
        return row["id"]

    def start_session(self, account: str) -> str:
        token = secrets.token_urlsafe(32)
        with self.connection(write=True) as db:
            db.execute("DELETE FROM sessions WHERE expires <= ?", (now(),))
            db.execute("INSERT INTO sessions VALUES(?,?,?)", (token_hash(token), account, now() + SESSION_TTL))
        return token

    def authenticated(self, token: str) -> tuple[str, str]:
        with self.connection() as db:
            row = db.execute(
                """SELECT users.id,users.role FROM sessions JOIN users ON users.id=sessions.account_id
                   WHERE token_hash=? AND expires>?""", (token_hash(token), now())
            ).fetchone()
        if not row:
            raise StoreError(401, "Sign in to continue.")
        return row["id"], row["role"]

    def stop_session(self, token: str) -> None:
        with self.connection(write=True) as db:
            db.execute("DELETE FROM sessions WHERE token_hash=?", (token_hash(token),))

    @staticmethod
    def spent(db: sqlite3.Connection, account: str, month: str) -> int:
        return db.execute(
            """SELECT coalesce(sum(monthly_used),0) FROM ai_jobs
               WHERE account_id=? AND month=? AND status IN ('pending','complete')""", (account, month)
        ).fetchone()[0]

    def purge_expired(self) -> None:
        timestamp = now()
        with self.connection(write=True) as db:
            expired = db.execute(
                """UPDATE ai_jobs SET status='refunded',completed=? WHERE status='pending' AND created<=?
                   RETURNING account_id,extra_used""", (timestamp, timestamp - RESERVATION_TTL)
            ).fetchall()
            for row in expired:
                if row["extra_used"]:
                    db.execute("UPDATE users SET extra=extra+? WHERE id=?", (row["extra_used"], row["account_id"]))
            db.execute("UPDATE ai_jobs SET response=NULL WHERE completed<=? AND response IS NOT NULL", (timestamp - RESPONSE_TTL,))

    def account(self, account: str) -> dict:
        self.purge_expired()
        with self.connection() as db:
            row = db.execute(
                """SELECT u.email,u.role,u.plan,u.extra,p.credits,p.ads FROM users u JOIN plans p ON p.key=u.plan
                   WHERE u.id=?""", (account,)
            ).fetchone()
            if not row:
                raise StoreError(401, "Sign in to continue.")
            left = max(0, row["credits"] - self.spent(db, account, utc_month()))
        return {"email": row["email"], "role": row["role"], "plan": row["plan"], "monthly_remaining": left,
                "extra_credits": row["extra"], "remaining": left + row["extra"], "ads": bool(row["ads"])}

    def reserve(self, account: str, key: str, digest: str, operation: str) -> tuple[int, bytes | None]:
        self.purge_expired()
        month = utc_month()
        with self.connection(write=True) as db:
            previous = db.execute(
                "SELECT status,body_digest,response,cost FROM ai_jobs WHERE account_id=? AND request_key=?", (account, key)
            ).fetchone()
            if previous:
                if not compare_digest(previous["body_digest"], digest):
                    raise StoreError(409, "Use a new request key when the inputs change.")
                if previous["status"] == "complete" and previous["response"]:
                    return previous["cost"], previous["response"]
                raise StoreError(409, "That request key was already used. Check credit history before retrying.")
            row = db.execute(
                "SELECT p.credits,u.extra FROM users u JOIN plans p ON p.key=u.plan WHERE u.id=?", (account,)
            ).fetchone()
            if not row:
                raise StoreError(401, "Sign in to continue.")
            cost = db.execute("SELECT credits FROM ai_costs WHERE operation=?", (operation,)).fetchone()[0]
            included = min(cost, max(0, row["credits"] - self.spent(db, account, month)))
            extra = cost - included
            if extra > row["extra"]:
                raise StoreError(402, "This operation exceeds your available AI credits.")
            if extra:
                db.execute("UPDATE users SET extra=extra-? WHERE id=?", (extra, account))
            db.execute(
                """INSERT INTO ai_jobs(account_id,request_key,body_digest,operation,status,month,cost,monthly_used,extra_used,created)
                   VALUES(?,?,?,?,'pending',?,?,?,?,?)""", (account, key, digest, operation, month, cost, included, extra, now())
            )
            return cost, None

    def finish(self, account: str, key: str, response: bytes | None) -> None:
        with self.connection(write=True) as db:
            updated = db.execute(
                """UPDATE ai_jobs SET status=?,response=?,completed=?
                   WHERE account_id=? AND request_key=? AND status='pending' RETURNING extra_used""",
                ("complete" if response is not None else "refunded", response, now(), account, key),
            ).fetchone()
            if not updated:
                if response is not None:
                    raise StoreError(409, "The reservation expired. Credits were restored.")
                return
            if response is None and updated["extra_used"]:
                db.execute("UPDATE users SET extra=extra+? WHERE id=?", (updated["extra_used"], account))

    def history(self, account: str) -> list[dict]:
        self.purge_expired()
        with self.connection() as db:
            return [dict(row) for row in db.execute(
                "SELECT operation,status,cost,created FROM ai_jobs WHERE account_id=? ORDER BY created DESC,rowid DESC LIMIT 40", (account,)
            )]

    def sponsor(self, account: str, placement: str) -> dict | None:
        with self.connection() as db:
            row = db.execute(
                """SELECT s.id,s.brand,s.headline,s.description,s.cta,s.url FROM sponsors s
                   JOIN users u ON u.id=? JOIN plans p ON p.key=u.plan AND p.ads=1
                   WHERE placement=? AND enabled=1 ORDER BY s.created DESC,s.id LIMIT 1""", (account, placement)
            ).fetchone()
        return dict(row) if row else None

    @staticmethod
    def audit(db: sqlite3.Connection, actor: str, action: str, subject: str) -> None:
        db.execute("INSERT INTO admin_audit(actor_id,action,subject,created) VALUES(?,?,?,?)", (actor, action, subject, now()))

    def grant(self, actor: str, target: str, plan: str, credits: int) -> None:
        with self.connection(write=True) as db:
            row = db.execute("UPDATE users SET plan=?,extra=extra+? WHERE id=? RETURNING id", (plan, credits, target)).fetchone()
            if not row:
                raise StoreError(404, "Account was not found.")
            self.audit(db, actor, "entitlements.grant", f"{target} · {plan} · +{credits} credits")

    def update_plan(self, actor: str, key: str, values: dict) -> None:
        with self.connection(write=True) as db:
            db.execute(
                "UPDATE plans SET monthly=:monthly,yearly=:yearly,credits=:credits,file_limit=:file_limit,storage_gb=:storage_gb WHERE key=:key",
                values | {"key": key},
            )
            self.audit(db, actor, "plan.update", key)

    def set_cost(self, actor: str, operation: str, cost: int) -> None:
        with self.connection(write=True) as db:
            db.execute("UPDATE ai_costs SET credits=? WHERE operation=?", (cost, operation))
            self.audit(db, actor, "ai_cost.update", f"{operation} · {cost}")

    def save_sponsor(self, actor: str, values: dict) -> str:
        key = values["id"] or uuid4().hex
        with self.connection(write=True) as db:
            db.execute(
                """INSERT INTO sponsors(id,placement,brand,headline,description,cta,url,enabled,created)
                   VALUES(:id,:placement,:brand,:headline,:description,:cta,:url,:enabled,:created)
                   ON CONFLICT(id) DO UPDATE SET placement=excluded.placement,brand=excluded.brand,
                   headline=excluded.headline,description=excluded.description,cta=excluded.cta,url=excluded.url,enabled=excluded.enabled""",
                values | {"id": key, "created": now()},
            )
            self.audit(db, actor, "campaign.upsert", key)
        return key

    def overview(self) -> dict:
        self.purge_expired()
        with self.connection() as db:
            counts = {
                "accounts": db.execute("SELECT count(*) FROM users").fetchone()[0],
                "paid_entitlements": db.execute("SELECT count(*) FROM users WHERE plan!='free'").fetchone()[0],
                "completed_jobs": db.execute("SELECT count(*) FROM ai_jobs WHERE status='complete'").fetchone()[0],
                "active_campaigns": db.execute("SELECT count(*) FROM sponsors WHERE enabled=1").fetchone()[0],
            }
            queries = {
                "users": "SELECT id,email,plan,role,extra,created FROM users ORDER BY created DESC LIMIT 100",
                "campaigns": "SELECT id,placement,brand,headline,description,cta,url,enabled FROM sponsors ORDER BY created DESC LIMIT 100",
                "audit": "SELECT action,subject,created FROM admin_audit ORDER BY id DESC LIMIT 40",
            }
            return {"counts": counts} | {key: [dict(row) for row in db.execute(query)] for key, query in queries.items()}
