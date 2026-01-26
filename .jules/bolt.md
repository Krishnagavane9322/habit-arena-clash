## 2024-05-23 - N+1 Query in Battle List
**Learning:** Found N+1 query pattern where `Participant.countDocuments` was called for every battle in a loop. Mongoose models don't auto-batch this.
**Action:** Replaced with single `Participant.aggregate` query using `$match` (with `$in`) and `$group` to fetch counts for all battles at once.
