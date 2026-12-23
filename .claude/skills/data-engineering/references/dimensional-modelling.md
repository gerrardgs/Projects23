# Dimensional modelling

How to shape the business-level layer so that reports are simple, fast and agree with each other. Terms follow the [Kimball Group techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/), read on 2026-12-23. Pipeline rules are in the [skill](../SKILL.md); the reporting tool on top is in [bi-and-dax](../../data-analysis/references/bi-and-dax.md).

## 1. Four decisions, in this order

1. **Business process**: one thing that happens and is measured, such as an order line, a payment or a daily stock count.
2. **Grain**: what exactly one row means, in one sentence. Declare it before choosing columns, and never mix two grains in one table ([grain](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/)). Start from the most detailed level available: detail can be summed, a summary cannot be split.
3. **Dimensions**: the who, what, where and when that people filter and group by.
4. **Facts**: the numbers that are true at that grain.

Result: a **star**, one fact table joined directly to its dimension tables.

## 2. Facts

| Kind | Example | Rule |
| :--- | :--- | :--- |
| Additive | quantity, amount | Sum across every dimension |
| Semi-additive | account balance, stock level | Sum across some dimensions, not across time: use the last or average value |
| Non-additive | ratio, percentage, unit price | Store the parts and divide after summing |

Table types: **transaction** (one row per event), **periodic snapshot** (one row per period), **accumulating snapshot** (one row per process, updated as it passes its milestones), and **factless** (the event itself is the information, such as attendance).

## 3. Dimensions

- Use a **surrogate key** made by the warehouse, and keep the source key as an attribute. Source keys get reused and collide between systems.
- Keep dimensions wide and flat, with readable labels instead of codes.
- **Conformed dimensions**: one customer, product and date table shared by every fact table. It is what makes two reports comparable.
- Build a date table with fiscal periods and holidays. One date table can serve several roles, such as order date and delivery date.
- Never leave a foreign key null: point to an explicit "Unknown" or "Not applicable" row.

**When an attribute changes**, choose per attribute and write it down:

| Type | Effect | Use when |
| :--- | :--- | :--- |
| 1 | Overwrite | The old value was a mistake, or nobody needs it. Past reports change |
| 2 | [New row](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/) with a new surrogate key, effective date, expiry date and current flag | History must stay as it was |
| 3 | Extra column for the previous value | Two views are compared during one change |

With type 2, load each fact with the key that was valid **when the event happened**, not the current one. If a fact arrives before its dimension row, insert a placeholder row and complete it later.

## 4. Tests that belong in the pipeline

- The grain is unique: no duplicates on the columns that define it.
- Every fact key exists in its dimension.
- Type 2 periods do not overlap or leave gaps, and each source key has exactly one current row.
- Row counts and totals reconcile with the source, within a stated tolerance.
- Joining to a dimension does not change the number of fact rows.

## 5. When not to

An application's own database stays normalised ([sql-queries](../../backend-engineering/references/sql-queries.md) section 6). For a one-off analysis, a tidy flat table is enough. Build a star when several people or reports will ask different questions of the same process.
