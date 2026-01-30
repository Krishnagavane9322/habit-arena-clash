## 2026-01-30 - Singleton Mocking in Express Controllers
**Learning:** When unit testing Express controllers that use singleton service instances (like `cacheService`), standard `jest.mock` auto-mocking might lead to reference mismatches or call tracking issues, especially when coupled with `catchAsync` wrappers.
**Action:** Use explicit factory functions in `jest.mock` (e.g., `jest.mock('...', () => ({ method: jest.fn() }))`) and consider verifying object identity if call assertions fail unexpectedly.
