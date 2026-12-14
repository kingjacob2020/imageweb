# Tags are stored as comma-separated text

Each photo's tags live in one text column (for example `"Dog, Golden retriever, Snout"`), not a Postgres `text[]` array or a separate tags table. For a one-person gallery this is the simplest thing that works: saving tags is one string, and search is plain string code (split on commas, trim, match). Switching later would mean migrating existing rows and rewriting the insert and search code, so only revisit this if tags need data of their own (such as per-tag scores) or search outgrows simple string matching.
