## 2025-01-28 - Express Version Misunderstanding Leading to NoSQL Injection
**Vulnerability:** `req.query` was excluded from NoSQL sanitization based on a code comment claiming Express 5 usage (where `req.query` is read-only). However, the project uses Express 4, where `req.query` is mutable, allowing attackers to inject MongoDB operators like ``.
**Learning:** Security assumptions based on comments can be dangerous if the underlying dependency version differs. Always verify the actual installed version of critical frameworks.
**Prevention:** Sanitize `req.query` explicitly in Express 4 applications. Use tools like `express-mongo-sanitize` or custom middleware that covers body, params, and query.
