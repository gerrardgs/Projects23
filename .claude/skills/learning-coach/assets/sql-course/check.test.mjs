import assert from "node:assert/strict";
import { test } from "node:test";
import { checkAnswer, parseAnswers } from "./check.mjs";
import { EXERCISES } from "./exercises.mjs";

const exercise = (id) => EXERCISES.find((item) => item.id === id);

test("every reference solution passes, returns rows, and ids are 1 to n", () => {
  assert.deepEqual(EXERCISES.map(({ id }) => id), EXERCISES.map((_, index) => index + 1));
  for (const item of EXERCISES) assert.deepEqual(checkAnswer(item, item.solution), { ok: true, message: "correct" });
});

const COMMON_MISTAKES = [
  [2, "SELECT name FROM member WHERE town <> 'Solo'"],
  [3, "SELECT id FROM loan WHERE taken_on BETWEEN '2026-01-01' AND '2026-01-30'"],
  [6, "SELECT m.name, COUNT(*) FROM member m LEFT JOIN loan l ON l.member_id = m.id GROUP BY m.id"],
  [6, "SELECT m.name, COUNT(l.id) FROM member m JOIN loan l ON l.member_id = m.id GROUP BY m.id"],
  [8, "SELECT m.name, COUNT(l.id), COALESCE(SUM(f.amount_cents), 0) FROM member m LEFT JOIN loan l ON l.member_id = m.id LEFT JOIN fine f ON f.member_id = m.id GROUP BY m.id"],
  [9, "SELECT t.name, MIN(l.id) FROM loan l JOIN tool t ON t.id = l.tool_id GROUP BY t.id"],
  [10, "SELECT id, taken_on, COUNT(*) OVER (ORDER BY taken_on) FROM loan ORDER BY taken_on, id"],
  [12, "SELECT name, 1 FROM member WHERE referred_by = 1"],
];
for (const [id, sql] of COMMON_MISTAKES) {
  test(`exercise ${id} rejects a common mistake: ${sql.slice(0, 48)}`, () => {
    assert.equal(checkAnswer(exercise(id), sql).ok, false);
  });
}

test("an answer that hard-codes the visible data fails on the second data set", () => {
  const result = checkAnswer(exercise(7), "SELECT 'Clamp'");
  assert.equal(result.ok, false);
  assert.match(result.message, /^correct on the visible data/);
});

test("order matters only where the task asks for it", () => {
  assert.equal(checkAnswer(exercise(1), exercise(1).solution.replace(" DESC", "")).message, "right rows, wrong order");
  assert.equal(checkAnswer(exercise(7), `${exercise(7).solution} ORDER BY t.name DESC`).ok, true);
});

test("errors, writes and runaway joins are reported, not thrown", () => {
  assert.match(checkAnswer(exercise(1), "SELEC 1").message, /^error: /);
  assert.match(checkAnswer(exercise(1), "DELETE FROM fine").message, /^error: .*readonly/);
  assert.match(checkAnswer(exercise(1), "SELECT 1 FROM loan a, loan b, loan c, loan d").message, /more than 1000 rows/);
});

test("answers are split by headings, empty ones are ignored, duplicates refused", () => {
  const answers = parseAnswers("intro\n-- 1\nSELECT 1;\n-- Exercise 2\n-- only a note\n-- exercise 3\r\nSELECT 3\r\n");
  assert.deepEqual([...answers.keys()], [1, 3]);
  assert.throws(() => parseAnswers("-- 1\nSELECT 1\n-- 1\nSELECT 2"), /appears twice/);
});
