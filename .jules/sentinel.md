## 2024-05-22 - NoSQL Injection via req.query
**Vulnerability:** `req.query` was not being sanitized by `mongoSanitization` middleware, allowing attackers to inject NoSQL operators (e.g., `?field[$ne]=value`) to bypass filters.
**Learning:** Even though Express 5 might make `req.query` read-only, Express 4 allows writing to it. Middleware claiming "Express 5 compatibility" may skip necessary sanitization for Express 4.
**Prevention:** Explicitly sanitize `req.query` in `mongoSanitization` middleware if running on Express 4.
