## 2026-02-07 - NoSQL Injection via Unsanitized `req.query` in Express 4

**Vulnerability:** The custom `mongoSanitization` middleware explicitly skipped sanitizing `req.query` based on a code comment claiming it was read-only in Express 5. However, the project runs on Express 4, where `req.query` is mutable and parsed using `qs` (allowing nested objects), enabling attackers to inject NoSQL operators (e.g., `$ne`, `$gt`) directly into Mongoose queries.

**Learning:** Code comments can be dangerously misleading, especially regarding framework behavior and versions. Relying on assumptions about future framework versions (Express 5) while running on current versions (Express 4) creates security gaps.

**Prevention:** Always verify the running framework version and its default behavior regarding input mutability. Sanitize all user inputs (`body`, `params`, `query`) explicitly, regardless of assumptions about immutability.
