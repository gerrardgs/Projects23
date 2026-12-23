#!/usr/bin/env node
// Checks answers of the SQL course by comparing result rows, on two data sets.
// Usage: node check.mjs --list | node check.mjs --hint 6 | node check.mjs answers.sql
// Needs Node.js 22.16 or newer (node:sqlite). No dependencies, no network, nothing is written to disk.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { EXERCISES } from "./exercises.mjs";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const MAX_ROWS = 1000;

/** Splits a file into answers. Each starts with a line such as "-- 3" or "-- exercise 3". */
export function parseAnswers(text) {
  const answers = new Map();
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^--\s*(?:exercise\s+)?(\d+)\s*$/i);
    if (heading) {
      current = Number(heading[1]);
      if (answers.has(current)) throw new Error(`exercise ${current} appears twice`);
      answers.set(current, "");
    } else if (current !== null) {
      answers.set(current, `${answers.get(current)}${line}\n`);
    }
  }
  return new Map([...answers].filter(([, sql]) => sql.replace(/--.*$/gm, "").trim() !== ""));
}

function openDatabase(withVariant) {
  const database = new DatabaseSync(":memory:");
  database.exec(read("seed.sql"));
  if (withVariant) database.exec(read("variant.sql"));
  database.exec("PRAGMA query_only = ON");
  return database;
}

function rowsOf(database, sql) {
  const statement = database.prepare(sql);
  statement.setReturnArrays(true);
  const rows = [];
  for (const row of statement.iterate()) {
    if (rows.length === MAX_ROWS) throw new Error(`more than ${MAX_ROWS} rows; is a join condition missing?`);
    rows.push(JSON.stringify(row));
  }
  return rows;
}

function difference(actual, expected, ordered) {
  if (actual.length !== expected.length) return `returned ${actual.length} row(s), expected ${expected.length}`;
  if (actual.join() === expected.join()) return null;
  const sameRows = [...actual].sort().join() === [...expected].sort().join();
  if (sameRows) return ordered ? "right rows, wrong order" : null;
  return "right number of rows, but different values or column order";
}

/** Returns { ok, message } for one answer. The message never contains the solution. */
export function checkAnswer(exercise, sql) {
  for (const withVariant of [false, true]) {
    const database = openDatabase(withVariant);
    try {
      const problem = difference(rowsOf(database, sql), rowsOf(database, exercise.solution), exercise.ordered === true);
      if (problem !== null) {
        const where = withVariant ? "correct on the visible data, but with extra rows it " : "";
        return { ok: false, message: `${where}${problem}` };
      }
    } catch (error) {
      return { ok: false, message: `error: ${error.message}` };
    } finally {
      database.close();
    }
  }
  return { ok: true, message: "correct" };
}

function report(answers) {
  const results = EXERCISES.map((exercise) => {
    const sql = answers.get(exercise.id);
    if (sql === undefined) return { exercise, state: "todo", message: "no answer yet" };
    const { ok, message } = checkAnswer(exercise, sql);
    return { exercise, state: ok ? "pass" : "FAIL", message };
  });
  for (const { exercise, state, message } of results) {
    console.log(`${state.padEnd(4)} ${String(exercise.id).padStart(2)} ${exercise.topic}: ${message}`);
  }
  const passed = results.filter(({ state }) => state === "pass").length;
  console.log(`${passed} of ${EXERCISES.length} correct`);
  return results.some(({ state }) => state === "FAIL") ? 1 : 0;
}

function main([argument, value]) {
  if (argument === "--list") {
    for (const { id, topic, task } of EXERCISES) console.log(`${id}. ${topic}\n   ${task}`);
    return 0;
  }
  if (argument === "--hint") {
    const exercise = EXERCISES.find(({ id }) => id === Number(value));
    console.log(exercise ? exercise.hint : `there is no exercise ${value}`);
    return exercise ? 0 : 2;
  }
  if (argument === undefined || argument.startsWith("-")) {
    console.error("usage: node check.mjs --list | --hint <number> | <answers.sql>");
    return 2;
  }
  return report(parseAnswers(readFileSync(argument, "utf8")));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exitCode = main(process.argv.slice(2));
