# Sentinel Journal

## 2024-05-22 - Information Leakage in Manual Error Handling
**Vulnerability:** The `forgotPassword` controller explicitly returned `stack: err.stack` in a `res.status(500).json(...)` response inside a `catch` block.
**Learning:** Manual error handling using `res.json` inside `catch` blocks bypasses the centralized error handling middleware (`errorHandler`), which is responsible for sanitizing errors based on environment (e.g., hiding stack traces in production).
**Prevention:** In Express controllers, always propagate errors using `next(err)` or throw a custom error (e.g., `ApiError`) that the framework/middleware catches. Avoid constructing error responses manually in controllers unless strictly necessary and sanitized.
