## 2026-01-30 - [CRITICAL] NoSQL Injection in Query Params
**Vulnerability:** `req.query` was explicitly excluded from sanitization due to a misunderstanding about Express 5 compatibility, while the app runs on Express 4. This allowed NoSQL injection via query parameters (e.g., `?username[$ne]=admin`).
**Learning:** Never assume framework behavior without verifying the version. Comments explaining "why" something is UNSAFE should be treated with extreme suspicion.
**Prevention:** Always sanitize ALL inputs (`body`, `params`, `query`) regardless of framework version unless explicitly proven safe by test.
