# Docsy API

The live OpenAPI specification is at `/api/openapi.json`. The interactive reference is at `/api/docs`. The API returns JSON and accepts application/json requests.

| Endpoint | Access | Operation |
| --- | --- | --- |
| `GET /health` | Public | Readiness and provider availability |
| `GET /v1/plans` | Public | Plan catalog, operation costs and XASRI AI availability |
| `POST /v1/accounts` | Public | Create a Free account and an eight-hour bearer session |
| `POST /v1/session` | Public | Authenticate an account |
| `DELETE /v1/session` | Session | Revoke the current bearer token |
| `GET /v1/me` | Session | Plan, available credits and sponsor entitlement |
| `GET /v1/credits/history` | Session | Recent reserved, completed or refunded operations |
| `GET /v1/sponsor?placement=home` | Session | Campaign selected for an eligible placement |
| `POST /v1/ai` | Session | Process approved document excerpts |
| `GET /v1/admin/overview` | Admin | Account and campaign counts, plans and audit |
| `POST /v1/admin/accounts/{id}/grant` | Admin | Set a plan and optionally grant extra credits |
| `PUT /v1/admin/plans/{key}` | Admin | Update pricing and allowances |
| `PUT /v1/admin/costs/{operation}` | Admin | Update operation credits |
| `PUT /v1/admin/sponsors` | Admin | Create or update a campaign |

## Document question

Set the request headers `Authorization: Bearer <session-token>` and `Idempotency-Key: <unique-request-key>`. Send consent only after the user confirms transmission. Document labels are ordinal and omit the filename.

```json
{
  "operation": "question",
  "query": "When does the office close?",
  "consent": true,
  "documents": [
    {
      "label": "Document 1",
      "pages": [{"page": 2, "text": "The office closes at 5 PM."}]
    }
  ]
}
```

A successful response has an `answer`, verified `citations` (zero-based document index, page and exact quote), `cost` and `remaining`. Reuse a request key when retrying identical inputs after an interrupted connection. Completed responses are retrievable for 15 minutes. A conflict indicates that the key has another payload, is active or no longer has a cached response.
