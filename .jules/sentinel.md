## 2025-02-19 - Express 4 req.query Injection
**Vulnerability:** NoSQL Injection in `req.query` was possible because `mongoSanitization` middleware explicitly skipped `req.query`, incorrectly assuming Express 5's read-only behavior applied to the Express 4 environment in use.
**Learning:** Middleware assumptions about framework versions must be verified against `package.json`. Express 4 `req.query` is mutable and writable, requiring sanitization just like `req.body` and `req.params`.
**Prevention:** Verify `package.json` versions when encountering version-specific comments. Ensure all user input sources (`query`, `body`, `params`) are sanitized unless strictly read-only and immutable.
