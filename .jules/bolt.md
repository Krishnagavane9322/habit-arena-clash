## 2025-02-14 - MongoDB Array Counting Optimization
**Learning:** Fetching large arrays (e.g., `solvedBy` list of user IDs) just to get their length using `.find()` is a massive performance bottleneck as it transfers all data to the application layer.
**Action:** Use MongoDB Aggregation Pipeline with `$project` and `$size` (e.g., `{ count: { $size: "$arrayField" } }`) to compute the count at the database level and exclude the array field from the result.

## 2025-02-14 - Set Lookup Optimization
**Learning:** Using `Array.includes()` inside a `map` loop results in O(N*M) complexity, which scales poorly.
**Action:** Convert the lookup array to a `Set` (O(N) creation) and use `Set.has()` (O(1) lookup) to reduce overall complexity to O(N).
