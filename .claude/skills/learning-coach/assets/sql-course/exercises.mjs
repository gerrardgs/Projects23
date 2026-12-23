// Exercises of the SQL course. `ordered` means that the row order is part of the task.
// The reference queries are solutions: try first, look later.
export const EXERCISES = [
  {
    id: 1,
    topic: "Filter and sort",
    task: "Name and price_cents of tools that cost at least 400000, most expensive first, then by name.",
    ordered: true,
    hint: "ORDER BY takes several columns, each with its own direction.",
    solution: "SELECT name, price_cents FROM tool WHERE price_cents >= 400000 ORDER BY price_cents DESC, name",
  },
  {
    id: 2,
    topic: "Missing values",
    task: "Names of members who are not known to live in Solo. Include members without a town.",
    hint: "A comparison with NULL is neither true nor false.",
    solution: "SELECT name FROM member WHERE town IS NULL OR town <> 'Solo'",
  },
  {
    id: 3,
    topic: "Date ranges",
    task: "Ids of loans taken in January 2026, including its last day.",
    hint: "From the first day, up to but not including the first day of the next month.",
    solution: "SELECT id FROM loan WHERE taken_on >= '2026-01-01' AND taken_on < '2026-02-01'",
  },
  {
    id: 4,
    topic: "Grouping",
    task: "Each category with its number of tools and its average price_cents.",
    hint: "Every selected column is either grouped or aggregated.",
    solution: "SELECT category, COUNT(*), AVG(price_cents) FROM tool GROUP BY category",
  },
  {
    id: 5,
    topic: "Filtering groups",
    task: "Names of members with at least two loans, with the number of loans.",
    hint: "WHERE filters rows, HAVING filters groups.",
    solution:
      "SELECT m.name, COUNT(*) FROM member m JOIN loan l ON l.member_id = m.id GROUP BY m.id, m.name HAVING COUNT(*) >= 2",
  },
  {
    id: 6,
    topic: "Outer join",
    task: "Every member's name with the number of loans. Members without loans show 0.",
    hint: "COUNT(*) counts the empty row that a LEFT JOIN creates. COUNT(column) does not.",
    solution:
      "SELECT m.name, COUNT(l.id) FROM member m LEFT JOIN loan l ON l.member_id = m.id GROUP BY m.id, m.name",
  },
  {
    id: 7,
    topic: "Rows without a match",
    task: "Names of tools that were never borrowed.",
    hint: "NOT EXISTS says exactly this, and is not disturbed by NULL.",
    solution: "SELECT t.name FROM tool t WHERE NOT EXISTS (SELECT 1 FROM loan l WHERE l.tool_id = t.id)",
  },
  {
    id: 8,
    topic: "Totals from two tables",
    task: "Each member's name, number of loans and total of fines (0 if none).",
    hint: "Joining loans and fines directly multiplies rows. Aggregate each one first.",
    solution: `SELECT m.name, COALESCE(l.n, 0), COALESCE(f.total, 0) FROM member m
      LEFT JOIN (SELECT member_id, COUNT(*) AS n FROM loan GROUP BY member_id) l ON l.member_id = m.id
      LEFT JOIN (SELECT member_id, SUM(amount_cents) AS total FROM fine GROUP BY member_id) f ON f.member_id = m.id`,
  },
  {
    id: 9,
    topic: "Latest row per group",
    task: "For each tool that was borrowed: its name and the id of its latest loan. On equal dates the higher loan id wins.",
    hint: "Number the rows inside each group with ROW_NUMBER, then keep number 1.",
    solution: `SELECT name, id FROM (SELECT t.name, l.id, ROW_NUMBER() OVER (PARTITION BY l.tool_id ORDER BY l.taken_on DESC, l.id DESC) AS rn
      FROM loan l JOIN tool t ON t.id = l.tool_id) WHERE rn = 1`,
  },
  {
    id: 10,
    topic: "Running total",
    task: "Loan id, taken_on and the running number of loans up to and including that row, ordered by taken_on, then id.",
    ordered: true,
    hint: "Two loans share a date. The default window frame would count both at once.",
    solution: `SELECT id, taken_on, COUNT(*) OVER (ORDER BY taken_on, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
      FROM loan ORDER BY taken_on, id`,
  },
  {
    id: 11,
    topic: "Difference from the previous row",
    task: "For each loan: id and the days since the same member's previous loan (NULL for the first). Break ties by id.",
    hint: "LAG looks back inside a partition. julianday() turns a date into a number in SQLite.",
    solution: `SELECT id, julianday(taken_on) - julianday(LAG(taken_on) OVER (PARTITION BY member_id ORDER BY taken_on, id)) FROM loan`,
  },
  {
    id: 12,
    topic: "Recursion",
    task: "Names of everyone referred by Ayu, directly or through others, with the distance (1 = direct).",
    hint: "Start with the direct ones, then join the result with member again.",
    solution: `WITH RECURSIVE chain(id, name, distance) AS (
      SELECT id, name, 1 FROM member WHERE referred_by = (SELECT id FROM member WHERE name = 'Ayu')
      UNION SELECT m.id, m.name, c.distance + 1 FROM member m JOIN chain c ON m.referred_by = c.id)
      SELECT name, distance FROM chain`,
  },
];
