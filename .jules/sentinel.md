## 2026-01-25 - Manual Stack Trace Leaks
**Vulnerability:** Controllers were manually catching errors and returning JSON with `stack: err.stack`, bypassing the global error handler.
**Learning:** Even with a global error handler that respects NODE_ENV, individual controllers can override it and leak sensitive info if not careful.
**Prevention:** Always use `next(err)` or throw custom errors that the global handler catches. Avoid manual `res.status(500).json({ stack: ... })`.
