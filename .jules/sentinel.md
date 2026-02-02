# Sentinel's Journal

## 2025-02-12 - NoSQL Injection via Unsanitized Query Params
**Vulnerability:** `req.query` was explicitly excluded from NoSQL sanitization in `middleware/security.js`.
**Learning:** The exclusion was based on a code comment claiming `req.query` is read-only in Express 5. This created a critical gap in Express 4 (current version) and would still be risky in Express 5 if not handled (operators like `$ne` passed to Mongoose).
**Prevention:** Never exclude input sources (body, params, query) from sanitization based on future framework constraints without verifying current security implications. Use in-place sanitization (`sanitize(req.query)`) if re-assignment is blocked.
