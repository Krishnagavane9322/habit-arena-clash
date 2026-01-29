## 2024-05-22 - [CRITICAL] NoSQL Injection via req.query
**Vulnerability:** Custom sanitization middleware explicitly skipped `req.query` assuming it was read-only (Express 5 behavior), but on Express 4 it is writable and a vector for NoSQL injection.
**Learning:** Middleware was copied or written with future-proofing in mind that actually created a vulnerability in the present environment.
**Prevention:** Ensure all input sources (`body`, `params`, `query`) are sanitized, and verify framework assumptions (like read-only properties) before excluding them.
