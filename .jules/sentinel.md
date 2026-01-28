## 2024-05-22 - Stack Trace Leakage in Error Responses
**Vulnerability:** A controller (`authController.js`) was manually constructing error responses with `stack: err.stack` in the catch block, bypassing the centralized error handler.
**Learning:** Developers might manually handle errors in `catch` blocks and inadvertently expose sensitive information, forgetting that `catchAsync` or the global error handler manages environment-specific response formatting.
**Prevention:** Always use `throw new ApiError(...)` or `next(err)` inside controllers. Do not manually construct error JSON responses for 500 errors unless strictly necessary and sanitized.
