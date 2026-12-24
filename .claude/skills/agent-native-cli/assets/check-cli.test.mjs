import assert from "node:assert/strict";
import { execFile, spawnSync } from "node:child_process";
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { checkContract, contractProblems } from "./check-cli.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const execute = promisify(execFile);
const WRITERS = 12;
let folder;

before(async () => {
  folder = await mkdtemp(path.join(tmpdir(), "check-cli-"));
  await cp(path.join(here, "example-cli"), folder, { recursive: true });
});
after(() => rm(folder, { recursive: true, force: true }));

/** Checks a throwaway tool whose whole behaviour is `body`. */
async function problemsOf(body, extra = {}) {
  const file = path.join(folder, "bad.mjs");
  await writeFile(file, `const args = process.argv.slice(2);\n${body}`);
  const contract = { command: [process.execPath, file], read: [["info"]], invalid: [["nope"]], ...extra };
  return checkContract(contract, folder);
}
const GOOD_START = `if (args[0].startsWith("--")) { console.log("text"); process.exit(0); }
if (args[0] === "nope") { console.error("unknown"); process.exit(2); }\n`;

test("the example tool keeps its contract", () => {
  const result = spawnSync(process.execPath, [path.join(here, "check-cli.mjs"), path.join(folder, "contract.json")]);
  assert.equal(result.status, 0, String(result.stderr));
});

test("a message mixed into the JSON output is reported", async () => {
  const problems = await problemsOf(`${GOOD_START}console.log("Loading..."); console.log("{}");`);
  assert.deepEqual(problems, ['read "info": stdout is not exactly one JSON value (send messages to stderr)']);
});

test("terminal colours in machine output are reported", async () => {
  const problems = await problemsOf(`${GOOD_START}console.log("\\u001b[32m{}\\u001b[0m");`);
  assert.deepEqual(problems, ['read "info": stdout contains terminal escape codes']);
});

test("a failure that exits 0 in silence is reported twice", async () => {
  const problems = await problemsOf(`console.log("{}");`);
  assert.equal(problems.length, 2);
  assert.match(problems[0], /believes it worked/);
  assert.match(problems[1], /no explanation on stderr/);
});

test("a dry run that writes is reported", async () => {
  await writeFile(path.join(folder, "data.txt"), "before");
  const body = `${GOOD_START}if (args[0] === "save") (await import("node:fs")).writeFileSync("data.txt", "after");
console.log("{}");`;
  const contract = { dryRun: [{ args: ["save"], unchanged: ["other.txt", "data.txt"] }] };
  assert.deepEqual(await problemsOf(body, contract), ['dry run "save": changed data.txt']);
});

test("a command that never finishes is reported", async () => {
  const problems = await problemsOf(`${GOOD_START}setInterval(() => {}, 1000);`, { timeoutMs: 700 });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /did not finish in time/);
});

test("a missing program is reported, not thrown", () => {
  const problems = checkContract({ command: ["no-such-program-xyz"], read: [["a"]], invalid: [["b"]] }, folder);
  assert.equal(problems.length, 4);
  assert.match(problems[0], /could not start/);
});

test("an incomplete contract is a usage error", async () => {
  assert.equal(contractProblems({}).length, 3);
  assert.equal(contractProblems({ command: ["a"], read: [["b"]], invalid: [["c"]], dryRun: [{ args: ["d"] }] }).length, 1);
  await writeFile(path.join(folder, "empty.json"), "{}");
  const result = spawnSync(process.execPath, [path.join(here, "check-cli.mjs"), path.join(folder, "empty.json")]);
  assert.equal(result.status, 2);
});

test("wrong usage and failure have different exit codes", () => {
  const tool = (...args) => spawnSync(process.execPath, [path.join(folder, "tool.mjs"), ...args], { cwd: folder }).status;
  assert.equal(tool("set-title"), 2);
  assert.equal(tool("info", "--project", "missing.json"), 1);
});

test("parallel writers lose no update and leave no lock or temporary file", async () => {
  const names = Array.from({ length: WRITERS }, (_, index) => `layer-${index}`);
  await Promise.all(
    names.map((name) => execute(process.execPath, [path.join(folder, "tool.mjs"), "add-layer", name], { cwd: folder })),
  );
  const { layers } = JSON.parse(await readFile(path.join(folder, "project.json"), "utf8"));
  assert.deepEqual([...layers].sort(), ["background", ...names].sort());
  assert.deepEqual((await readdir(folder)).filter((name) => /\.(lock|tmp)$/.test(name)), []);
});
