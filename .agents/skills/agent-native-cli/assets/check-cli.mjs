#!/usr/bin/env node
// Checks that a command-line tool keeps the contract an agent depends on: help and version work, bad input fails
// loudly, read commands print exactly one JSON value on stdout, a dry run changes nothing, and nothing waits for a
// keyboard. It runs the commands listed in the contract file, so list only commands that are safe to run.
//
// Usage (Node.js 22+, no dependencies):
//   node check-cli.mjs <contract.json>
// Contract (paths and commands are resolved from the folder of the contract file):
//   {
//     "command": ["node", "tool.mjs"],
//     "read":    [["info", "--json"]],
//     "invalid": [["no-such-command"]],
//     "dryRun":  [{ "args": ["set-title", "x", "--dry-run"], "unchanged": ["project.json"] }],
//     "timeoutMs": 10000
//   }
// Exit code 0 when the contract holds, 1 when it does not, 2 on usage or read errors.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_TIMEOUT_MS = 10_000;
const ESCAPE = String.fromCharCode(27);

const isText = (value) => typeof value === "string";
const isArgumentList = (value) => Array.isArray(value) && value.every(isText);
const isListOf = (value, test) => Array.isArray(value) && value.length > 0 && value.every(test);
const isDryRun = (item) => isArgumentList(item?.args) && isListOf(item?.unchanged, isText);

export function contractProblems(contract) {
  const { command, read, invalid, dryRun } = contract ?? {};
  const requirements = [
    [isListOf(command, isText), '"command" must be a non-empty list of strings'],
    [isListOf(read, isArgumentList), '"read" must list at least one read-only command'],
    [isListOf(invalid, isArgumentList), '"invalid" must list at least one rejected command'],
    [dryRun === undefined || isListOf(dryRun, isDryRun), '"dryRun" entries need "args" and a non-empty "unchanged" list'],
  ];
  return requirements.filter(([met]) => !met).map(([, problem]) => problem);
}

function run(contract, directory, args) {
  const [program, ...prefix] = contract.command;
  const result = spawnSync(program, [...prefix, ...args], {
    cwd: directory,
    encoding: "utf8",
    input: "",
    shell: false,
    timeout: contract.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  });
  if (result.error?.code === "ETIMEDOUT") return { ...result, failure: "did not finish in time (does it wait for input?)" };
  if (result.error) return { ...result, failure: `could not start: ${result.error.message}` };
  return result;
}

function checkInformational(contract, directory, flag) {
  const result = run(contract, directory, [flag]);
  if (result.failure) return [`${flag}: ${result.failure}`];
  const problems = [];
  if (result.status !== 0) problems.push(`${flag}: exit code ${result.status}, expected 0`);
  if (result.stdout.trim() === "") problems.push(`${flag}: nothing on stdout`);
  return problems;
}

function jsonProblem(stdout) {
  if (stdout.includes(ESCAPE)) return "stdout contains terminal escape codes";
  try {
    JSON.parse(stdout);
    return undefined;
  } catch {
    return "stdout is not exactly one JSON value (send messages to stderr)";
  }
}

function checkRead(contract, directory, args) {
  const label = `read "${args.join(" ")}"`;
  const result = run(contract, directory, args);
  if (result.failure) return [`${label}: ${result.failure}`];
  if (result.status !== 0) return [`${label}: exit code ${result.status}, expected 0`];
  const problem = jsonProblem(result.stdout);
  return problem ? [`${label}: ${problem}`] : [];
}

function checkInvalid(contract, directory, args) {
  const label = `invalid "${args.join(" ")}"`;
  const result = run(contract, directory, args);
  if (result.failure) return [`${label}: ${result.failure}`];
  const problems = [];
  if (result.status === 0) problems.push(`${label}: exit code 0, so a caller believes it worked`);
  if (result.stderr.trim() === "") problems.push(`${label}: no explanation on stderr`);
  return problems;
}

function fingerprint(file) {
  try {
    return createHash("sha256").update(readFileSync(file)).digest("hex");
  } catch (error) {
    if (error.code === "ENOENT") return "absent";
    throw error;
  }
}

function checkDryRun(contract, directory, { args, unchanged }) {
  const label = `dry run "${args.join(" ")}"`;
  const files = unchanged.map((file) => path.resolve(directory, file));
  const before = files.map(fingerprint);
  const result = run(contract, directory, args);
  if (result.failure) return [`${label}: ${result.failure}`];
  const problems = unchanged
    .filter((_, index) => fingerprint(files[index]) !== before[index])
    .map((file) => `${label}: changed ${file}`);
  if (result.status !== 0) problems.push(`${label}: exit code ${result.status}, expected 0`);
  return problems;
}

export function checkContract(contract, directory) {
  return [
    ...checkInformational(contract, directory, "--help"),
    ...checkInformational(contract, directory, "--version"),
    ...contract.read.flatMap((args) => checkRead(contract, directory, args)),
    ...contract.invalid.flatMap((args) => checkInvalid(contract, directory, args)),
    ...(contract.dryRun ?? []).flatMap((entry) => checkDryRun(contract, directory, entry)),
  ];
}

function load(file) {
  const contract = JSON.parse(readFileSync(file, "utf8"));
  const problems = contractProblems(contract);
  if (problems.length > 0) throw new Error(problems.join("; "));
  return contract;
}

function main(argv) {
  if (argv.length !== 1) {
    console.error("usage: node check-cli.mjs <contract.json>");
    return 2;
  }
  let contract;
  try {
    contract = load(argv[0]);
  } catch (error) {
    console.error(`check-cli: ${error.message}`);
    return 2;
  }
  const problems = checkContract(contract, path.dirname(path.resolve(argv[0])));
  for (const problem of problems) console.error(problem);
  if (problems.length === 0) console.log("check-cli: the contract holds");
  return problems.length === 0 ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
