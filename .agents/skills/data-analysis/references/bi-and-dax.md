# BI reports, Power BI and DAX

Building reports that others will trust and reuse. Power BI facts are from [Microsoft Learn](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema), read on 2026-12-23. Sections 1 and 4 apply to any BI tool.

## 1. Before the first chart

- Name the decision, the person who makes it and how often. A report nobody acts on is a cost.
- Write each metric once: formula, unit, filters, time zone, source, owner. Two reports with two "revenue" figures destroy trust in both.
- Do the shaping upstream in this order of preference: warehouse, then the tool's query step, then the model. Logic hidden in one report cannot be reused.

## 2. Model

- Use a star schema: separate fact and dimension tables, not one wide table ([dimensional modelling](../../data-engineering/references/dimensional-modelling.md)).
- Relationships run one-to-many from dimension to fact, with filters flowing one way. Microsoft advises [minimising bidirectional relationships](https://learn.microsoft.com/en-us/power-bi/guidance/relationships-bidirectional-filtering): they slow queries and confuse readers.
- Use one marked date table. Hide keys and technical columns.
- Import mode is the usual starting point. Query the source directly only when freshness or size requires it, and measure the result.

## 3. DAX

The language is small; **context** is the hard part ([overview](https://learn.microsoft.com/en-us/dax/dax-overview)).

- **Row context** is the current row, as in a calculated column. **Filter context** is the set of filters that apply to a cell: slicers, axes and filters written in the formula. `CALCULATE` changes the filter context.
- A **measure** is computed at query time in the current filter context. A **calculated column** is computed at refresh and stored. Use a measure for anything that aggregates, and a column only to slice or filter by.
- Do not average averages. Divide total by total.

```dax
Margin % =
VAR Revenue = SUM ( Sales[Amount] )
VAR Cost = SUM ( Sales[Cost] )
RETURN DIVIDE ( Revenue - Cost, Revenue )
```

[Variables](https://learn.microsoft.com/en-us/dax/best-practices/dax-variables) avoid repeated calculation and make steps testable. [`DIVIDE`](https://learn.microsoft.com/en-us/dax/best-practices/dax-divide-function-operator) handles a zero or blank denominator. (This example was not executed: no DAX engine was available when it was written.)

Check each measure against a hand-written SQL query, for the grand total and for at least one filtered cell. Totals are where context mistakes show.

## 4. Report and access

- One page answers one question. Put the answer first and the detail below it, with units, period and time of last refresh visible.
- Follow the chart and accessibility rules in the [skill](../SKILL.md) section 5.
- **[Row-level security](https://learn.microsoft.com/en-us/power-bi/guidance/rls-guidance)**: a person in several roles sees the union of what those roles allow. Test as real users, including one with two roles. Hiding a page or a column is not security.
- Keep report definitions in version control where the tool supports it, with separate development and production workspaces.
- Watch refresh failures and usage. Retire reports nobody opens, after asking their owner.
