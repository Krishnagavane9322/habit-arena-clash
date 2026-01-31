## 2024-05-23 - Testing catchAsync Controllers
**Learning:** The `catchAsync` middleware wrapper in this codebase returns `undefined` instead of the Promise returned by the wrapped async function. This causes `await controller(req, res)` in unit tests to return immediately, before the controller logic executes.
**Action:** When unit testing controllers wrapped in `catchAsync`, do not rely on awaiting the controller call. Instead, use a Promise that resolves when a side effect occurs (e.g., when `res.json` is called) to ensure the test waits for completion.
