## 2025-02-12 - Critical NoSQL Injection Gap
**Vulnerability:** `req.query` was explicitly excluded from Mongo sanitization in custom middleware, allowing NoSQL injection via query parameters (e.g. `?difficulty[$ne]=Easy`).
**Learning:** The exclusion was intentional but misguided, based on a future compatibility concern (Express 5 read-only query) that prioritized theoretical future upgrades over immediate security on the current version (Express 4).
**Prevention:** Security mitigations should address the *current* runtime environment first. Use version-appropriate solutions (e.g., mutating `req.query` in Express 4, using a copy in Express 5) rather than leaving gaps.
