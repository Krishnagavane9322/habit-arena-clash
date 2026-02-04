## 2025-02-18 - Information Leakage in Error Responses
**Vulnerability:** Stack traces were explicitly included in 500 error responses in `authController.js`'s `forgotPassword` method, even in production.
**Learning:** Developers sometimes manually handle errors and return responses without using the centralized error handler, inadvertently bypassing security checks (like `NODE_ENV` checks) that hide sensitive information.
**Prevention:** Always use the centralized error handling middleware (`next(err)`) or ensure manual error responses strictly filter out sensitive details like stack traces. Use `logger.error(err)` for debugging instead of sending details to the client.
