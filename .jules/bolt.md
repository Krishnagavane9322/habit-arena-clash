## 2025-02-05 - Leaderboard Array Counting
**Learning:** Fetching large arrays (e.g., `dsaSolved` containing potentially thousands of objects) for multiple users just to calculate their length (`.length`) creates significant network and memory overhead.
**Action:** Replace `User.find()` with `User.aggregate()` and use `$project` with `{ count: { $size: "$array" } }` to offload the counting to the database and return only the integer result.
