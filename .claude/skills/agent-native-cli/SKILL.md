---
name: agent-native-cli
description: Design, build, review and test command-line tools that AI agents and scripts can use reliably, including a command line around desktop or GUI software that has none - choosing between a CLI, an MCP server and a direct API, driving the real application instead of imitating it, JSON output and exit codes, introspection, dry runs, sessions and undo, locking and atomic saves, safe subprocess calls, proof that an export is right, and a tested contract checker. Use when building or wrapping a CLI for an agent, automating GIMP, Blender, LibreOffice or similar software, making an existing tool scriptable, or judging a ready-made harness such as CLI-Anything.
license: MIT
metadata:
  version: "1.0.0"
---

# Agent-Native CLI

An agent can operate any program that takes text commands, reports in a fixed format and fails visibly. Most desktop software does none of that at its surface, yet usually has an engine that can be scripted. This skill turns that engine into a small, dependable command line.

The method is adapted from [HKUDS/CLI-Anything](https://github.com/HKUDS/CLI-Anything) (Apache-2.0). What was taken, changed and left out is in [references/cli-anything.md](references/cli-anything.md). Output conventions follow the [Command Line Interface Guidelines](https://clig.dev/).

## 1. Choose the interface

Stop at the first line that fits:

1. **The software already has a usable CLI** (`ffmpeg`, `psql`, `gh`): use it. A wrapper adds a layer to maintain.
2. **It has a documented API or scripting library** and one program needs it: call it directly ([api-integration](../api-integration/SKILL.md)).
3. **It has a scriptable engine but no convenient commands**, and agents or people will reuse it from a shell: build a CLI with this skill.
4. **Several agent clients need it, or it needs sign-in per user, streaming or a remote host**: build an MCP server ([ai-agent-systems](../ai-agent-systems/SKILL.md) section 2). It can share the CLI's core module.
5. **Nothing but the screen can be driven**: GUI automation is the last resort. It breaks when the layout changes, so keep it short and check each step's result.

A ready-made harness is a dependency: vet it with section 7 first.

## 2. Study the software before writing commands

- Find the **engine** behind the window (a render library, a batch mode, a scripting console, a server protocol) and read its documentation for the installed version.
- Find the **project format** (XML, JSON, ZIP, SQLite) and whether it is documented. Work on a copy until a round trip through the real application is proven.
- List the actions users perform and map each to an engine call. Mark those with no equivalent; they become documented limits.
- Write down the first three tasks an agent must finish. They decide which commands exist.

## 3. Use the real software

- The CLI prepares the input, calls the installed application and checks what comes out. Do not rebuild its rendering or file conversion in your own code: the result will differ in ways nobody notices at first.
- The application is a required dependency. Find it once (`shutil.which`, an explicit setting), check its version, and when it is absent stop with the install instruction. Never fall back silently to a weaker renderer.
- **The rendering gap**: an effect saved in the project file may be ignored by the tool that renders it, with exit code 0. Prefer the application's own renderer; if you must translate an effect, record the mapping and units, and report every effect that could not be translated in the output and with a non-zero exit code unless the caller accepted the loss.

## 4. The contract

| Topic | Rule |
| :--- | :--- |
| Results | stdout carries the result only; progress, warnings and errors go to stderr |
| `--json` | exactly one JSON value, stable field names, no colour codes; adding a field is compatible, renaming one is a breaking change |
| Exit codes | 0 only when the requested result exists; different codes for wrong usage and for failure, listed in `--help` |
| Errors | say what failed, with which input, and what to do next |
| Looking | `info`, `list` and `status` change nothing, so an agent can check state before and after each step |
| Changing | one command for one logical operation; repeating it is safe, or it says why it refuses |
| `--dry-run` | describes the change and writes nothing: no project save, no export, no network write |
| Prompts | none without a terminal; a missing value is a usage error; a destructive command needs an explicit flag |
| Long work | a time limit, progress on stderr, and a clean stop that removes partial files |
| Help | every command has a description and one example that runs as printed |

An interactive mode is optional. Agents work best with single commands and state in a file.

## 5. State shared by several commands

- Keep state in one project file the user can name (`--project`). Save after each successful change, and say where.
- Hold the lock around **read, change and write**. A lock around the write alone still loses updates: two processes read the same version, and the second save erases the first.
- Write to a temporary file, flush it, then rename it over the original. Emptying the original and writing into it leaves half a file after a crash.
- Undo needs a history of states or inverse operations with a size limit. Exports and network calls cannot be undone, so say that.

[assets/example-cli](assets/example-cli/) shows both rules in a small working tool; its test starts 12 writers at once and loses nothing.

## 6. Safety

- Start programs with an argument list, never a command string through a shell. A file name that begins with `-` is read as an option: pass absolute paths, or `--` where the program supports it.
- Allow known values for codecs, formats and filters. Escape text placed inside XML, SVG or generated scripts with the right encoder.
- Resolve paths before use and keep output inside the folder the user named. Never overwrite without `--overwrite`.
- A project file from someone else is untrusted input: many formats can carry scripts, macros or remote links. Turn automatic script execution off and process it in a sandbox ([security-hardening](../security-hardening/SKILL.md)).
- Keep credentials in the environment or the system keychain, not in the project file, arguments or logs.
- Send no usage data without consent.

## 7. A ready-made harness

Follow [technology-adoption](../technology-adoption/SKILL.md) section 8, and also check: which program it really calls; whether missing effects are reported; whether it starts a shell; what it sends over the network; and whether the install can be pinned to a commit. Run it in a sandbox on a copy first. The review of the CLI-Anything catalogue is in [references/cli-anything.md](references/cli-anything.md).

## 8. Test

1. **Core**: each operation on made-up data, with edge cases and rejected input.
2. **Files**: the project files you write open in the real application and survive a round trip.
3. **Real software**: a full export through the installed application. If it is missing, the job fails; a skipped test is reported as skipped, never as passed.
4. **Installed command**: call the program as an agent does, from another folder, and check exit code, stdout and stderr.
5. **The contract**: describe safe commands in a contract file and run `node assets/check-cli.mjs contract.json` in CI. It checks help, version, clean JSON, loud failures, dry runs that write nothing, and commands that hang.
6. **An agent**: give it the three tasks from section 2 with only `--help` to read. Where it guesses wrong, fix the help or the command.

**Exit code 0 does not prove the export.** Check that the file exists, matches its type, is complete, and has the expected size, duration or page count. Then look at it, or compare it with an approved result.

## Done when

- [ ] The interface choice is recorded, and nothing already available was rebuilt
- [ ] The real application does the work; its version, and every action or effect not supported, are documented
- [ ] `check-cli.mjs` passes in CI on a contract that covers reading, rejected input and dry runs
- [ ] Parallel changes lose no update, and an interrupted save leaves a readable file
- [ ] No shell strings, no silent fallback, no telemetry without consent
- [ ] At least one export was checked by content and seen by a person, and an agent finished the three tasks using only the help
