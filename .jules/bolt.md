## 2025-01-26 - Payload Reduction in Mongoose
**Learning:** `User.find()` fetches entire documents including large arrays (e.g., `dsaSolved`). Projecting `array.length` in JavaScript requires fetching the array first, causing massive network/memory overhead as the array grows.
**Action:** Use `User.aggregate()` with `$project: { count: { $size: "$array" } }` to compute the count at the database level and exclude the array from the payload.

## 2025-01-26 - Jest Hoisting and Mock Factories
**Learning:** `jest.mock()` is hoisted above all imports and variable declarations. Accessing variables declared outside the mock factory (like `const mockFn = jest.fn()`) throws a ReferenceError.
**Action:** Define mocks directly inside the factory `jest.mock(..., () => ({ method: jest.fn() }))` and retrieve the mock reference from the required module in the test body.
