# PostgreSQL in production

What to know before you design, change or tune a PostgreSQL database. Written from the [official documentation](https://www.postgresql.org/docs/current/), read on 2026-12-23, when "current" was version 19. Check the version you run (`SHOW server_version;`): a feature or default below may differ in an older one. Choosing a store at all is in [data-stores](data-stores.md); query writing is in [sql-queries](sql-queries.md).

## 1. Versions

Each major version is supported for five years, then gets no more fixes. On 2026-12-23 the [versioning page](https://www.postgresql.org/support/versioning/) listed 15 to 19 as supported, with 15 the next to end. Always run the current minor release, and plan the major upgrade before the final release date.

## 2. MVCC and vacuum

- Every statement sees a snapshot. Reading never blocks writing and writing never blocks reading ([MVCC](https://www.postgresql.org/docs/current/mvcc-intro.html)).
- The price: an `UPDATE` or `DELETE` leaves a dead row version behind. [`VACUUM`](https://www.postgresql.org/docs/current/routine-vacuuming.html) makes that space reusable inside the table, updates the visibility map that index-only scans need, and freezes old rows. It normally does not return space to the operating system.
- Keep autovacuum on. Every table must be vacuumed at least once every two billion transactions, or transaction ID wraparound threatens the data.
- Autovacuum starts after about 50 rows plus 20 percent of the table have changed ([settings](https://www.postgresql.org/docs/current/runtime-config-vacuum.html)). On a very large table that is late: lower `autovacuum_vacuum_scale_factor` for that table.
- A transaction left open holds back cleanup for the whole database. Set `idle_in_transaction_session_timeout`, and look for old transactions in `pg_stat_activity` when a table bloats.
- `VACUUM FULL` rewrites the table under an exclusive lock, so treat it as downtime. Version 19 adds [`REPACK`](https://www.postgresql.org/docs/current/sql-repack.html) with a `CONCURRENTLY` option. To empty a table, use `TRUNCATE`, not `DELETE`.

## 3. Transactions and locks

| Level | What you get | Your duty |
| :--- | :--- | :--- |
| Read Committed (default) | Each statement sees data committed before it began | Two statements in one transaction can see different data |
| Repeatable Read | One snapshot for the whole transaction | Retry on serialization failure |
| Serializable | As if transactions ran one after another | Retry on serialization failure |

Read Uncommitted behaves like Read Committed ([isolation](https://www.postgresql.org/docs/current/transaction-iso.html)).

- For check-then-act logic use a constraint first, then `INSERT ... ON CONFLICT` (atomic even under concurrency), then `SELECT ... FOR UPDATE` or Serializable with retries.
- Prevent deadlocks by taking locks on several rows or tables in the same order everywhere ([locking](https://www.postgresql.org/docs/current/explicit-locking.html)). Keep transactions short and never wait for a user or a remote API inside one.
- `FOR UPDATE SKIP LOCKED` lets several workers take different rows from a job table.

## 4. Indexes

| Type | Use for |
| :--- | :--- |
| B-tree (default) | Equality, ranges, sorting, and `LIKE 'abc%'` patterns anchored at the start |
| GIN | Values with many parts: arrays, `jsonb`, full-text search |
| GiST, SP-GiST | Geometry, ranges, nearest neighbour |
| BRIN | Very large tables whose column follows the physical order, such as an append-only timestamp |
| Hash | Simple equality only |

Source: [index types](https://www.postgresql.org/docs/current/indexes-types.html).

- Multi-column B-tree: equality columns first, then the range or sort column. `INCLUDE` adds columns for index-only scans without making them part of the key.
- A partial index (`WHERE status = 'open'`) stays small when queries always filter the same way.
- PostgreSQL does not create an index on the referencing side of a foreign key. Add it when you join on it or delete parent rows.
- Every index slows writes and takes space. Drop unused ones only with the owner's approval, after checking `pg_stat_user_indexes` on every replica.

## 5. Reading a plan

1. Find the expensive statements with [`pg_stat_statements`](https://www.postgresql.org/docs/current/pgstatstatements.html), not by guessing.
2. Run `EXPLAIN (ANALYZE, BUFFERS)`. `ANALYZE` [really executes the statement](https://www.postgresql.org/docs/current/sql-explain.html): wrap a write in `BEGIN; ... ROLLBACK;`, and do not run it on production without approval.
3. Compare estimated rows with actual rows. A large gap means stale statistics (`ANALYZE table`) or correlated columns (`CREATE STATISTICS`).
4. Look for a sequential scan that discards most rows, a sort or hash that spills to disk, and a nested loop with far more iterations than planned.
5. Change one thing and measure again with realistic data volume.

## 6. Changing a live schema

| Change | Safer way |
| :--- | :--- |
| New index | `CREATE INDEX CONCURRENTLY`. It does not block writes, cannot run in a transaction block, and leaves an `INVALID` index if it fails: drop that and retry |
| New column with a default | A non-volatile default is stored as metadata, so existing rows are not rewritten. A volatile one (such as `random()`) rewrites the table |
| `NOT NULL` or a check on a large table | Add the constraint `NOT VALID`, then `VALIDATE CONSTRAINT` separately. A valid check that proves no nulls lets `SET NOT NULL` skip the scan |
| Rename or type change | Expand and contract: add the new column, write both, backfill in batches, switch reads, then remove the old one |

Set `lock_timeout` in the migration session. An `ALTER TABLE` waiting for its lock also blocks every query queued behind it. Sources: [ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html), [CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html).

## 7. Partitioning, row security, backup

- **[Partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html)** pays off when queries filter on the partition key, or when old data is dropped a partition at a time. A unique constraint must include all partition key columns.
- **[Row-level security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)** is a good second wall for multi-tenant data. Superusers, roles with `BYPASSRLS` and normally the table owner bypass it, so the application must connect as another role (or use `FORCE ROW LEVEL SECURITY`). Test it with that role.
- **[Point-in-time recovery](https://www.postgresql.org/docs/current/continuous-archiving.html)** needs a base backup plus an unbroken sequence of archived WAL. A replica is not a backup: it repeats a mistaken `DELETE`. Restore on a schedule and record how long it took.
- **Connections** cost memory each. Use a pooler (PgBouncer or the provider's), and keep pool sizes across all application instances below `max_connections`.

## Done when

- [ ] Supported major version, current minor release, upgrade date known
- [ ] Autovacuum on; no long idle transactions; timeouts set per role or session
- [ ] Slow statements found by measurement, with plans compared before and after
- [ ] Migrations tested on realistic volume, with `lock_timeout` and a way back
- [ ] A restore was performed, not assumed
