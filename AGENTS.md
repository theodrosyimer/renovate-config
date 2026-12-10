# renovate-config — agent notes

`@thyi/renovate-config`: the owner's shared Renovate preset (`default.json`), read by every
project from `github>theodrosyimer/renovate-config#vX.Y.Z`, and the one command that sets a project
up to extend it, `renovate-config setup`. The clone on the Mac is
`~/dev/projects/personal/renovate-setup`, the repository's name before 2026-12-10. The work still
open is `plan.md`; what the last session left is `handoff.md`.

| What                                                                      | Where                                                                            |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| What the preset does, how it is released and validated                    | [README.md](README.md)                                                           |
| What a project does to use it, the steps by hand included (parts 2 and 3) | [docs/consumer-setup.md](docs/consumer-setup.md)                                 |
| Why the preset is as it is                                                | [docs/decision-log.md](docs/decision-log.md)                                     |
| The setup command's blueprint: its scenarios                              | [src/renovate/prd.json](src/renovate/prd.json)                                   |
| The setup command's words: its command, output, exit codes, steps by hand | [src/renovate/contracts/command-line.ts](src/renovate/contracts/command-line.ts) |

## How the setup command is built

- **Its blueprint is `src/renovate/prd.json`**, in the prd skill's format. A behavior change starts
  there, then its scenario test; validate with
  `sh ~/.claude/skills/dev__prd/scripts/validate.sh src/renovate/prd.json`. No `verify` round, no
  TDD (owner, 2026-12-10), as `@thyi/contract` is built.
- **Each scenario runs as a test**, named `describe('<slice id>') > describe('Scenario: <scenario>')`,
  its Given written as files in a scratch project (`scratch-project.fixture.ts`), its When run
  through the handler with the real disk and `GitHubFake`.
- **The code is laid out as claude-code's `rules/code-architecture.md` says**, the module being
  `src/renovate/`: `contracts/` (the public contract: the command line's words, the preset, the
  project layout), `infrastructure/` (the disk, and git with the GitHub CLI), `slices/set-up-project/`;
  `src/cli.ts` is the command line, `src/index.ts` the public contract only.
- **The `gh` calls are never run by a test**: they change a real repository.

## Commands

From the repository's root: `pnpm install`, `pnpm check` (types, then tests), `pnpm build` (to
`dist/`, the published form) and `pnpm fmt`. The command sets up the folder it runs in, so run it
from source in the project, never here:
`node --conditions=@repo/source ~/dev/projects/personal/renovate-setup/src/cli.ts setup`. The
pre-commit hook runs the format check, both validator runs and `pnpm check`.
