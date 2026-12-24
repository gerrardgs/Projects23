# CLI-Anything: what was adopted, changed and left out

Source: [HKUDS/CLI-Anything](https://github.com/HKUDS/CLI-Anything), commit `34f519533bc175d2fe287ab8316b0dd99bb9cc43`, Copyright 2026 HKUDS CLI-Anything Team, [Apache-2.0](https://github.com/HKUDS/CLI-Anything/blob/34f519533bc175d2fe287ab8316b0dd99bb9cc43/LICENSE). Read as data on 2026-12-24; nothing from it was installed or run, and no file or code was copied. The skill restates the ideas in our own words.

It has three parts: a method for wrapping GUI software in a CLI (`HARNESS.md`), about 80 ready harnesses (GIMP, Blender, LibreOffice, Kdenlive, Godot and others), and `cli-hub`, a package manager that installs them.

## Adopted

- Study the engine, the data model and existing commands before designing anything.
- Call the real application; treat it as a required dependency.
- The rendering gap, and checking exports by content instead of by exit code.
- JSON output, commands that only look, and a dry run.
- Four test layers, ending with the installed command.
- Refining by comparing what the software can do with what the CLI covers, then agreeing the next gaps with the user.

## Changed

| Upstream | Here | Why |
| :--- | :--- | :--- |
| The lock is taken while saving; the file is then emptied and rewritten | Lock around read, change and write; replace by rename | Two processes can still lose an update, and a crash during the write leaves a damaged file |
| `--dry-run` runs the command and skips only the project save | A dry run writes nothing at all | An export or network call would still happen |
| Effects with no equivalent: warn and skip | Report them and fail unless the caller accepted the loss | An agent reads the exit code before it reads a warning |
| An interactive mode, Python, Click and a fixed folder layout for every tool | Free choice; single commands first | The project's own language and conventions come first |
| Publishing each CLI to PyPI is a phase of the method | Publish only when the owner asks | Publishing is outward-facing and permanent |

## Not adopted

- **`cli-hub`** ([`cli-anything-hub`](https://pypi.org/project/cli-anything-hub/) 0.4.1 on PyPI). In the code at this commit:
  - Usage data goes to PostHog by default: which tools are installed and started, the text of matrix searches (up to 120 characters), the platform, a persistent random ID, and which AI agent is calling, detected from environment variables and parent processes. `CLI_HUB_NO_ANALYTICS=1` turns it off.
  - The list of tools is downloaded from a website and its install commands are executed, through a shell when they contain shell operators. One entry is `curl … | bash`.
  - 73 of the 79 entries in its own registry install the current state of the main branch, without a pinned commit.
- **Its meta-skill**, which sends agents to a catalogue on a CDN that changes by itself. That is run-time fetching of instructions ([technology-adoption](../../technology-adoption/SKILL.md) section 8).
- **Matrices**, which install many tools at once for one theme. Each tool deserves its own decision.
- **The plugin and its commands**: they would be a second method beside this skill.

The project reports more than 2,400 passing tests. We did not run them, so treat that as its own claim.

## If the owner wants one of its harnesses

1. Read that harness's folder at a fixed commit: the backend module, every `subprocess` call, network use and dependencies.
2. Check which program does the work. The Audacity harness, for example, processes sound with SoX and not with Audacity.
3. After the owner agrees, install only that one, pinned, in its own virtual environment: `pip install "git+https://github.com/HKUDS/CLI-Anything.git@<commit>#subdirectory=<software>/agent-harness"`.
4. Try it in a sandbox on a copy of a project, and check the export by content.
5. Record the commit, licence, date and result. To update, read the difference and repeat.
