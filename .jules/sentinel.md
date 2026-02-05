## 2025-02-18 - Information Leakage Patterns
**Vulnerability:** Explicit stack trace exposure in API error responses and sensitive data (JWT secrets) in server logs.
**Learning:** Custom error handling in controllers (e.g., `try...catch` blocks that manually send responses) often bypasses global error handlers that safely sanitize production errors. Developers may add "temporary" debug logs that leak secrets and forget to remove them.
**Prevention:** Always use the global error handler (`next(err)`) or `ApiError` class instead of manually constructing error responses in controllers. Use a logger that automatically redact sensitive keys, or enforce strict linting against `console.log` in production code.
