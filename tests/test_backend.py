import asyncio
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import uuid

from fastapi.testclient import TestClient

from docsy.ai import ProviderError
from docsy.app import create_app
from docsy.config import Settings
from docsy.store import StoreError, now


class TestProvider:
    calls = 0

    async def respond(self, operation, query, documents):
        self.calls += 1
        await asyncio.sleep(0.015)
        if query == "fail":
            raise ProviderError("test outage")
        return {"answer": "The office closes at 5 PM.",
                "citations": [
                    {"document": 0, "page": 2, "quote": "The office closes at 5 PM."},
                    {"document": 0, "page": 7, "quote": "The office closes at 5 PM."},
                    {"document": 0, "page": 2, "quote": "Made-up quote."},
                ]}


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.provider = TestProvider()
        settings = Settings(database=Path(self.temp.name) / "test.sqlite3")
        self.app = create_app(settings, self.provider)
        self.client = TestClient(self.app)
        self.client.__enter__()
        self.store = self.app.state.store
        self.password = "temporary-fixture-password"
        created = self.client.post("/v1/accounts", json={"email": "reader@example.test", "password": self.password})
        self.assertEqual(created.status_code, 201)
        self.member = {"Authorization": "Bearer " + created.json()["token"]}
        self.account_id = self.store.authenticated(created.json()["token"])[0]
        self.actor_id = self.store.create("admin@example.test", self.password, "admin")
        self.admin = {"Authorization": "Bearer " + self.store.start_session(self.actor_id)}

    def tearDown(self):
        self.client.__exit__(None, None, None)
        self.temp.cleanup()

    def payload(self, query="When does the office close?", consent=True, operation="question"):
        return {"operation": operation, "query": query, "consent": consent,
                "documents": [{"label": "Document 1", "pages": [{"page": 2, "text": "The office closes at 5 PM."}]}]}

    def ask(self, query=None, key=None, **kwargs):
        headers = self.member | {"Idempotency-Key": key or uuid.uuid4().hex}
        return self.client.post("/v1/ai", headers=headers, json=self.payload(query or "What is the time?", **kwargs))

    def remaining(self):
        return self.client.get("/v1/me", headers=self.member).json()["remaining"]

    def test_plan_catalog_matches_the_brief(self):
        plans = self.client.get("/v1/plans").json()["plans"]
        self.assertEqual([plan["key"] for plan in plans], ["free", "plus", "pro", "business"])
        self.assertEqual([plan["monthly"] for plan in plans], ["₹0", "₹149", "₹299", "₹999/user"])
        self.assertEqual([plan["credits"] for plan in plans], [50, 500, 2000, 6000])

    def test_duplicate_request_is_charged_once_and_citations_are_verified(self):
        key = "demo-idempotency-key"
        first = self.ask(key=key)
        again = self.ask(key=key)
        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.json(), again.json())
        self.assertEqual(self.provider.calls, 1)
        self.assertEqual(self.remaining(), 49)
        self.assertEqual(len(first.json()["citations"]), 1)
        self.assertEqual(first.json()["citations"][0]["page"], 2)
        self.assertEqual(self.ask(query="Different query", key=key).status_code, 409)

    def test_consent_and_failure_leave_credits_intact(self):
        self.assertEqual(self.ask(consent=False).status_code, 422)
        self.assertEqual(self.provider.calls, 0)
        self.assertEqual(self.ask(query="fail", operation="summary").status_code, 502)
        self.assertEqual(self.remaining(), 50)
        history = self.client.get("/v1/credits/history", headers=self.member).json()
        self.assertEqual(history["items"][0]["status"], "refunded")

    def test_credit_writes_remain_consistent_with_concurrent_reservations(self):
        self.store.set_cost(self.actor_id, "summary", 40)
        with ThreadPoolExecutor(max_workers=4) as workers:
            def reserve(number):
                try:
                    self.store.reserve(self.account_id, f"reservation-{number}", str(number), "summary")
                    return True
                except StoreError as error:
                    self.assertEqual(error.status, 402)
                    return False
            results = list(workers.map(reserve, range(4)))
        self.assertEqual(results.count(True), 1)
        self.assertEqual(self.remaining(), 10)
        with self.store.connection(write=True) as db:
            db.execute("UPDATE ai_jobs SET created = ?", (now() - 240,))
        self.assertEqual(self.remaining(), 50)

    def test_admin_permissions_campaign_scope_and_entitlements(self):
        self.assertEqual(self.client.get("/v1/admin/overview", headers=self.member).status_code, 403)
        campaign = {"placement": "home", "brand": "XASRI", "headline": "Workspace test", "description": "Synthetic campaign",
                    "cta": "Learn more", "url": "https://example.test/", "enabled": True}
        created = self.client.put("/v1/admin/sponsors", json=campaign, headers=self.admin)
        self.assertEqual(created.status_code, 200)
        self.assertIsNotNone(self.client.get("/v1/sponsor?placement=home", headers=self.member).json()["campaign"])
        self.assertIsNone(self.client.get("/v1/sponsor?placement=tools", headers=self.member).json()["campaign"])
        self.assertEqual(self.client.get("/v1/sponsor?placement=reader", headers=self.member).status_code, 422)
        self.assertEqual(self.client.post("/v1/admin/accounts/" + self.account_id + "/grant", headers=self.admin,
            json={"plan": "pro", "credits": 100}).status_code, 204)
        self.assertIsNone(self.client.get("/v1/sponsor?placement=home", headers=self.member).json()["campaign"])
        self.assertEqual(self.remaining(), 2100)
        overview = self.client.get("/v1/admin/overview", headers=self.admin).json()
        self.assertEqual(overview["counts"]["paid_entitlements"], 1)
        self.assertEqual(overview["audit"][0]["action"], "entitlements.grant")

    def test_sessions_expire_on_logout_and_admin_page_has_csp(self):
        self.assertEqual(self.client.get("/v1/me").status_code, 401)
        self.assertEqual(self.client.delete("/v1/session", headers=self.member).status_code, 204)
        self.assertEqual(self.client.get("/v1/me", headers=self.member).status_code, 401)
        html = self.client.get("/admin")
        self.assertIn("Administrator sign-in", html.text)
        self.assertIn("frame-ancestors 'none'", html.headers["Content-Security-Policy"])
        self.assertEqual(self.client.get("/admin/dashboard.js").status_code, 200)

    def test_content_and_payload_limits(self):
        self.assertEqual(self.client.post("/v1/ai", headers=self.member,
            content=b" " * 400_000).status_code, 413)
        malformed = self.payload()
        malformed["documents"][0]["pages"].append(malformed["documents"][0]["pages"][0])
        reply = self.client.post("/v1/ai", headers=self.member | {"Idempotency-Key": "unique-test-key-123"}, json=malformed)
        self.assertEqual(reply.status_code, 422)
        self.assertNotIn("The office closes", reply.text)


if __name__ == "__main__":
    unittest.main()
