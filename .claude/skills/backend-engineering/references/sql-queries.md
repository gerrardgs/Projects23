# Writing correct and readable SQL

The mistakes that return a plausible but wrong answer, and the patterns that replace them. Rules are standard SQL; details are from the [PostgreSQL documentation](https://www.postgresql.org/docs/current/), read on 2026-12-23. Check your own engine for syntax. The examples marked *(run)* were executed with SQLite on that date and give the stated result.

## 1. Know the order of evaluation

`FROM` and `JOIN`, then `WHERE`, `GROUP BY`, `HAVING`, window functions, `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`. It explains most surprises: an alias from `SELECT` is not visible in `WHERE`, and a window function cannot be filtered in `WHERE`, so wrap it in a subquery or CTE.

## 2. Results that look right and are not

| Trap | Why | Instead |
| :--- | :--- | :--- |
| `x NOT IN (SELECT y ...)` returns no rows *(run)* | One `NULL` in the subquery makes the result unknown, never true ([docs](https://www.postgresql.org/docs/current/functions-subquery.html)) | `NOT EXISTS (...)` |
| A `LEFT JOIN` behaves like an inner join *(run)* | A `WHERE` condition on the right table removes the unmatched rows | Put the condition in `ON` |
| Totals too high after a join *(run)* | Joining two "many" tables multiplies rows | Aggregate each side first, then join |
| `COUNT(col)` smaller than `COUNT(*)` | `COUNT(col)` skips nulls | Choose deliberately |
| `WHERE col <> 'x'` misses rows | Rows where `col` is null are neither equal nor unequal | `IS DISTINCT FROM`, or handle null explicitly |
| `BETWEEN '2026-01-01' AND '2026-01-31'` on a timestamp | Excludes most of the last day | `>= start AND < next_start` |
| `DISTINCT` added to "fix" duplicates | Hides a wrong join | Find which join multiplies rows |

Check every query with a count you can predict: rows before the join, rows after it, and one total taken from a different path.

## 3. Window functions

They calculate across related rows without collapsing them.

```sql
-- latest order per customer (run)
SELECT * FROM (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC, id DESC) AS rn
  FROM orders o
) t WHERE rn = 1;

-- running total and change from the previous row (run)
SELECT day, amount,
       SUM(amount) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running,
       amount - LAG(amount) OVER (ORDER BY day) AS change
FROM sales;
```

- `ROW_NUMBER` is unique, `RANK` leaves gaps after ties, `DENSE_RANK` does not. Add a unique column to `ORDER BY`, or ties are ordered arbitrarily.
- With `ORDER BY`, the [default frame](https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS) is `RANGE ... CURRENT ROW`, which includes all rows tied with the current one. State `ROWS` for a true running total, and give `LAST_VALUE` an explicit frame to `UNBOUNDED FOLLOWING`.

## 4. CTEs and recursion

A CTE names a step, which helps readers. PostgreSQL merges a side-effect-free CTE that is used once into the main query and computes one that is used several times separately; `MATERIALIZED` and `NOT MATERIALIZED` override that ([docs](https://www.postgresql.org/docs/current/queries-with.html)). Use `WITH RECURSIVE` for trees and graphs, and guard against cycles: `UNION` instead of `UNION ALL`, a visited path, or a depth limit.

## 5. Speed

- Keep indexed columns bare: `created_at >= '2026-01-01'`, not `DATE(created_at) = ...`, unless an index on that expression exists.
- Page with the last seen key (`WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 50`) instead of a growing `OFFSET`.
- Name the columns you need. `SELECT *` breaks on schema changes and defeats index-only scans.
- Replace a query per row in application code with one query for the set.
- Pass values as parameters, never by building strings ([06-security](../../../rules/06-security.md) section 3).

## 6. Modelling

- Normalise until each fact is stored once (third normal form), and denormalise only for a measured need, with a stated way to keep the copies equal.
- Let the database enforce truth: primary and foreign keys, `UNIQUE`, `NOT NULL`, `CHECK`.
- Money as `numeric` or integer minor units, never floating point. Points in time with a time zone, stored in UTC. A calendar date as a date.
- Reporting models follow different rules: [dimensional modelling](../../data-engineering/references/dimensional-modelling.md).
