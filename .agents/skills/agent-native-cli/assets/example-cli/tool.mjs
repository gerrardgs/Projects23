#!/usr/bin/env node
// A small command-line tool that keeps the agent contract: results on stdout, messages on stderr, one JSON value with
// --json, distinct exit codes, a dry run that writes nothing, and no prompts. Copy the shape, not the commands.

import { parseArgs } from "node:util";
import { readState, updateState } from "./state.mjs";

const EXIT = { ok: 0, failed: 1, usage: 2 };
const HELP = `Usage: tool <command> [options]

Commands
  info                 show the project (changes nothing)
  set-title <title>    change the title
  add-layer <name>     append a layer

Options
  --project <file>     project file (default: project.json)
  --json               print one JSON value on stdout
  --dry-run            show the result without writing it
  --help, --version

Exit codes: 0 done, 1 failed, 2 wrong usage`;

class UsageError extends Error {}

function required(value, name) {
  if (value === undefined || value.trim() === "") throw new UsageError(`missing ${name}`);
  return value;
}

const COMMANDS = {
  info: (_, { project }) => readState(project),
  "set-title": ([title], options) => {
    const next = required(title, "<title>");
    return updateState(options.project, (state) => ({ ...state, title: next }), { dryRun: options["dry-run"] });
  },
  "add-layer": ([name], options) => {
    const layer = required(name, "<name>");
    const append = (state) => ({ ...state, layers: [...state.layers, layer] });
    return updateState(options.project, append, { dryRun: options["dry-run"] });
  },
};

function parse(argv) {
  try {
    return parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        project: { type: "string", default: "project.json" },
        json: { type: "boolean", default: false },
        "dry-run": { type: "boolean", default: false },
        help: { type: "boolean", default: false },
        version: { type: "boolean", default: false },
      },
    });
  } catch (error) {
    throw new UsageError(error.message);
  }
}

function report(state, options) {
  if (options["dry-run"]) console.error("dry run: nothing was written");
  if (options.json) console.log(JSON.stringify(state));
  else console.log(`${state.title} (${state.layers.length} layers)`);
}

async function main(argv) {
  const { values, positionals } = parse(argv);
  if (values.help) return console.log(HELP);
  if (values.version) return console.log("1.0.0");
  const [name, ...args] = positionals;
  if (!Object.hasOwn(COMMANDS, name ?? "")) throw new UsageError(`unknown command "${name ?? ""}"; see --help`);
  return report(await COMMANDS[name](args, values), values);
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(`tool: ${error.message}`);
  process.exitCode = error instanceof UsageError ? EXIT.usage : EXIT.failed;
}
