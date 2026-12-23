# SQL course: the tool library

Twelve exercises, from a simple filter to recursion, on a small database of people who borrow tools. Your answers are checked by comparing the **result**, so any correct query passes. Each answer also runs on a second data set, which catches queries that were right by luck.

You need Node.js 22.16 or newer. Nothing is installed, sent or written.

```sh
node check.mjs --list          # the tasks
node check.mjs answers.sql     # check your answers
node check.mjs --hint 6        # one hint
```

The tables are in [seed.sql](seed.sql). Read it first. Write your answers in one file:

```sql
-- 1
SELECT name, price_cents FROM tool WHERE ...

-- 2
SELECT ...
```

## How to work

1. Say in words what one row of the result means. Predict the number of rows.
2. Write the query and run the check.
3. If it fails, compare your prediction with the message before asking for a hint.
4. Repeat exercises 6, 8 and 10 a few days later, without looking. They hold the mistakes that most often reach real reports.

The solutions are in [exercises.mjs](exercises.mjs). Look only after two honest attempts, and then write the query again from memory. The background is in [SQL queries](../../../backend-engineering/references/sql-queries.md).

**For a coach or an agent**: do not paste a solution. Ask for the predicted number of rows, then give the hint, then a similar case with other tables ([skill](../../SKILL.md) section 4).
