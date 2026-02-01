## 2025-02-18 - MongoDB Aggregation for Array Counting
**Learning:** Fetching entire arrays (like `dsaSolved`) just to count their length in the application layer is a major performance bottleneck, especially when the arrays grow large. This wastes memory and network bandwidth.
**Action:** Use MongoDB Aggregation Pipeline with `$project` and `{$size: "$arrayField"}` to calculate the count on the database side and return only the number. This reduces data transfer by orders of magnitude (e.g., 10x speedup observed).
