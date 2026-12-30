# renovate-config — agent notes

This file MUST contain what is always true in this repository — every ruling the code and the
work follow, and how to do what every session does — and it MUST NOT contain the work not done
yet (`plan.md`'s), what a session leaves for the next (`handoff.md`'s), or history.

My shared Renovate preset (`default.json`), read by every project from
`github>theodrosyimer/renovate-config#vX.Y.Z`, and `org-inherited-config.json`, which Renovate reads
from this repository alone. The setup command that makes a project extend the preset is
`packages/renovate-config` of my private monorepo,
`~/dev/projects/personal/software-development-tools`, with its spec, its tests and its own
`AGENTS.md`. The clone on the Mac is `~/dev/projects/personal/renovate-setup`, the repository's name
before 2026-12-10. The work still open is `plan.md`; what the last session left is `handoff.md`.

## Set up a project

In the project's root, never in this repository:
`node --conditions=@repo/source ~/dev/projects/personal/software-development-tools/packages/renovate-config/src/cli.ts project setup`.
That one command is all I do, for every type of project, set up before or not: what every project
needs goes in the preset or in the setup, never in one project's own configuration, and never as a
step by hand.

## What a set-up project gets

What the preset does for every project that extends it, with no step by me; what the setup writes
beside it is in the monorepo's `packages/renovate-config/AGENTS.md`, under the same heading. Each row's details and reasons live in the record it names, never here.

| Capability                                                                                                                                                                                                                                                                    | Record                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Renovate runs only in the projects set up to extend the preset                                                                                                                                                                                                                | `org-inherited-config.decisions.json` |
| Third-party updates arrive weekly, Monday before 8 AM Europe/Paris; npm packages', runtime ones included, pnpm's and GitHub Actions' patch and minor updates come in one pull request that merges once CI passes; other managers' (Ansible, Docker, Python) wait for my merge | `default.decisions.json`              |
| My packages and the preset's own releases arrive at once and merge once CI passes, the preset's majors included                                                                                                                                                               | `default.decisions.json`              |
| Node.js in `.nvmrc`, and an exact `engines.node`, stay on the latest LTS: their patch and minor releases arrive at any time and merge once CI passes                                                                                                                          | `default.decisions.json`              |
| A major of `@types/node`, or of a GitHub Action, waits for approval on a branch of its own, so it never holds back a Node.js release or the action's minor                                                                                                                    | `default.decisions.json`              |
| GitHub Actions' pin and digest updates, and the pinning of any npm dependency but a pnpm override, merge once CI passes                                                                                                                                                       | `default.decisions.json`              |
| Stryker's update moves the version its signal-cleanup patch is keyed to, in the same pull request                                                                                                                                                                             | `default.decisions.json`              |
| Vitest's majors arrive and merge once CI passes; every other major but the preset's waits for the Dependency Dashboard's approval                                                                                                                                             | `default.decisions.json`              |
| A security fix of a direct dependency arrives at once, and Renovate excludes its exact version from the three days, so it installs                                                                                                                                            | `default.decisions.json`              |
| A transitive dependency's fix within its parent's range lands with the daily lock file maintenance, which merges once CI passes                                                                                                                                               | `default.decisions.json`              |
| Every Renovate branch is kept up to date with its base, so it is tested against the current `main`                                                                                                                                                                            | `default.decisions.json`              |

Beside them, a transitive dependency's fix outside its parent's range needs an override:
release-it-config's setup writes a workflow that adds it each day, tested by the project's CI, and
removes it once no longer needed (release-it-config's README, "Vulnerable dependencies").

## Where to read

| What                                                   | Where                                                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| What the preset does, how it is released and validated | [README.md](README.md)                                                                                                         |
| What a project does to use it, and what gates a merge  | [docs/consumer-setup.md](docs/consumer-setup.md)                                                                               |
| Why a file is as it is, and what was refused           | `<file>.decisions.json` beside it (`default.decisions.json` for the preset)                                                    |
| Why Renovate and not a tool of our own                 | [docs/adr/0001-use-renovate-instead-of-a-custom-update-tool.md](docs/adr/0001-use-renovate-instead-of-a-custom-update-tool.md) |

## Commands

From the repository's root: `pnpm install`, `pnpm check:own` (Renovate's validator on the three
configurations), `pnpm check` (types, tests), `pnpm format:check` and `pnpm lint:check` (`pnpm format`
and `pnpm lint` fix), configured from `@thyi/oxc-config`'s presets by its `oxc-config setup`. The
pre-commit hook runs the format check, the lint check, `pnpm check:own`, the integration tests and
test-config's `pnpm verify:pre-commit`, as the CI does; the commit-msg hook runs commitlint with
`@thyi/oxc-config`'s preset.

## Always true

My rulings, each dated:

- **The preset is alone here** (2026-12-25): its setup command is in the monorepo
  `software-development-tools`, the npm registry in `verdaccio-setup`. This repository releases GitHub
  releases only, and publishes nothing to npm.
- **Every project extends the preset**, edec and deploy-platform included; a project's own copy of
  the configuration lasts a short time only (2026-12-09). A project's own rules stay after the
  preset in its configuration; nothing of a project's Renovate configuration is removed before it
  is assessed against the preset (2026-12-09).
- **Notes and .dotfiles do not use the preset** (2026-12-10).
- **A project extends one exact release**, `#vX.Y.Z`, always; this repository's own
  `renovate.jsonc` alone extends it with no tag. The preset's own releases arrive at once and
  merge by themselves (2026-12-10).
- **The preset's own packages are an explicit list**, not the whole `@thyi` scope; any package
  may join it (2026-12-09). The commit that first publishes a package of mine to npm is followed by
  the one that adds its name here: `src/architecture/own-packages.test.ts` fails on a package this
  repository installs that the list leaves out, and sees no other. `@thyi/contract` is a
  development dependency of each project that records a contract, never installed globally (2026-12-09).
  My private tools, `glossary` and `note-copies` among them, are global commands on my Mac, linked to my
  monorepo of tools (2026-12-30): no project installs them, so Renovate has nothing to update there.
- **The preset automerges** every patch and minor update of an npm package, runtime
  dependencies included, of pnpm and of a GitHub Action (2026-12-23), never what a project's
  checks may not run, such as Ansible (2026-12-07), and keeps Renovate's branches up to date (2026-12-09).
- **No history log** (2026-12-11): no decision log and no record of past states; why a
  file is as it is lives beside it, in `<file>.decisions.json` (my convention, file name
  without its extension: `default.decisions.json`), with what was refused, current decisions only;
  a decision spanning the repository is an ADR in `docs/adr/`. History is `git log`.
- **The repository is public**, named `renovate-config` (2026-12-10).
- **Node is the latest LTS** (26.15.1 in `.nvmrc`, which the preset's Node.js updates keep
  current).
- **Release matters use `release-it-config`'s setup**, the source of truth of every project's
  release configuration and release workflow; the workflow is never written anew. This repository
  is set up by it, `pnpm exec release-it-config project setup --target github-release --private`.
- **The Mend Renovate app is installed on every repository** of the account: a project needs no
  step for it (2026-12-10). **Renovate runs only in the projects set up to extend the preset**
  (2026-12-17: "only the ones we have setup run"): `org-inherited-config.json` sets
  `onboarding: false`, so a repository with no configuration file is skipped, because the free
  plan runs one job at a time for the whole account (`org-inherited-config.decisions.json`).
- **The preset will list in `gitIgnoredAuthors`** the App whose commits regenerate contract
  references on Renovate's branches (2026-12-10; `plan.md`, step 7).
- **A transitive dependency's vulnerability waits for Renovate** (2026-12-10): Dependabot's
  security updates stay off. Renovate fixes it by updating the direct dependency that brings it:
  here every one of the 61 open alerts comes through `renovate`, `release-it`,
  `@release-it/conventional-changelog` or `oxfmt` (`pnpm audit --json`, paths), each with an
  update waiting in the Dependency Dashboard. A lock file refreshed alone fixes none of them: a
  scratch copy with `pnpm-lock.yaml` deleted and installed again audited the same 90 findings
  (low 7, moderate 37, high 43, critical 3), those parents pinning their dependencies exactly.
- **Transitive dependencies are fixed automatically, all three ways** (2026-12-17: "i
  want to work for transitive dependencies too"): a fix inside the parent's range by the
  preset's daily lock file maintenance, automerged (`default.decisions.json`); a fix in a newer
  parent by Renovate's update of that parent; a fix in neither by an override that
  release-it-config's scheduled `pnpm audit --fix` workflow writes and opens as a pull request
  with a GitHub App token, the workflow also removing every override no longer needed (2026-12-17: "this must remove the overrides!"). Renovate keeps an existing override current
  (renovate 45.16.3 reads `overrides` in `pnpm-workspace.yaml`, `extract/pnpm.ts`) but never
  writes one for pnpm (its lock-file-only updates cover npm and yarn lock files only,
  `manager/npm/update/locked-dependency/`).
- **Every project uses the latest Vitest** (2026-12-17: "i want my projects to use the
  latest vitest version"): the preset's last package rule takes Vitest's majors out of the
  Dependency Dashboard approval and automerges them, CI gating each.
- **The preset's schedule windows are at least eight hours**: Mend's free plan runs an active
  repository every 4 hours, and a narrower window can be missed (2026-12-17;
  `default.decisions.json`).
- **A security fix never waits for the three-day release age, and no exclusion outlives it**
  (2026-12-18: "this must be part of my renovate setup so that i never have to think about
  this dance", and "i want my projects to be safe and be up to date the earlier the better"): the
  preset makes Renovate exclude a direct dependency's fixed version
  (`toolSettings.minimumReleaseAgeExcludeSecurityUpdates`), release-it-config's audit
  workflow excludes a transitive one's, and the setup's `minimumReleaseAgeExcludePrune: true`
  makes pnpm drop each entry once the lockfile no longer resolves it. A Node.js release is no npm
  package: no three days hold it in the preset, and a project's own configuration must not add
  them.
- **Every capability the preset and the setup give a project is listed in "What a set-up project
  gets"** above, one row each with its record (2026-12-18: documented "for better
  discovery by any agents"): a change that adds or removes a capability updates its row in the
  same commit.
