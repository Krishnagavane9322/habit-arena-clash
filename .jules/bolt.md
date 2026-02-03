## 2025-02-20 - [Optimizing Nested Lookups in Mongoose Aggregations]
**Learning:** Mongoose documents often contain arrays of ObjectIds. When cross-referencing these (e.g., "has user solved this problem?"), naive `map` + `includes` creates O(N*M) complexity.
**Action:** Always convert the reference array (e.g., user's solved IDs) to a `Set` of strings before iterating the main list. This ensures O(1) lookups and O(N) total complexity. Be careful to stringify ObjectIds first as Set checks strict equality.
