# renovate-config

Shared Renovate preset for all thyi projects — monorepos, published
libraries, standalone apps. Update dependency policy **here, once**;
every consumer receives each release as a Renovate pull request.

## Set up a project

In the project's root, for every type of project, set up before or
not:

```bash
pnpm dlx @thyi/renovate-config project setup
```

Nothing is left to do by hand. What the command does, what it prints,
when it refuses and its exit codes:
[docs/contract-reference.md](docs/contract-reference.md), generated
from the recorded contract. In a project already set up, it raises the
release the project extends to its own and keeps the project's own
rules; run again, it writes nothing. The file it writes:
docs/consumer-setup.md, part 1.

A change not released yet runs from this repository's clone, in the
project's root:

```bash
node --conditions=@repo/source ~/dev/projects/personal/renovate-setup/src/cli.ts project setup
```

The same form serves a project whose `pnpm-workspace.yaml` sets a
`minimumReleaseAge` that does not yet except `@thyi/*`: there
`pnpm dlx` refuses a release younger than that age
(`ERR_PNPM_NO_MATURE_MATCHING_VERSION`, seen on 2026-12-11), the very
setting the setup adds.

## What the preset does

- `config:best-practices` — the Renovate maintainers' recommended
  baseline: `config:recommended` + docker/GitHub-Actions digest
  pinning, config migration, dev-dependency pinning, abandoned-package
  detection (no release in 1 year), 3-day npm cooldown
  (`security:minimumReleaseAgeNpm`), lockfile maintenance (weekly
  there; daily here, below).[^1]
- `:pinAllExceptPeerDependencies` — pins everything to exact versions
  (supply-chain policy) while keeping `peerDependencies` as ranges,
  which published libraries require. Safe across monorepos, libraries
  and apps. Python's `requires-python` stays a range too, as `engines`
  does: both say what a project supports.
- Own packages, **listed by name** in `default.json`'s first package
  rule (each `@thyi/…` package npm serves that my projects install, and this
  preset's own releases, `theodrosyimer/renovate-config`) — grouped into one
  PR, **no cooldown** (we published them), no schedule, no limit on open
  pull requests (Node.js and the daily lock file maintenance have none
  either), automerged once
  every check of the branch passed. This is the "publish a config → consumers are
  updated within one Renovate run" path. A package joins by adding its
  name to the list; a name acts only where a project declares the
  package and a registry serves it. A major of the npm packages waits
  for approval on the Dependency Dashboard; a major of the preset
  arrives and merges by itself, in a pull request of its own.
- The week's minor and patch updates come in two pull requests at most,
  so one CI run and one merge each: `renovate/dependencies`, those that
  merge by themselves, and `renovate/runtime-dependencies`, the others,
  which wait for my merge. A failing update holds its whole group until it
  is fixed or left out. Security fixes, majors, Node.js and my own
  packages keep pull requests of their own.
- Third-party `devDependencies` patch/minor — automerged; CI is the
  gate. So is every pnpm catalog entry (`pnpm.catalog.*`), runtime
  packages included, since a catalog does not tell development
  dependencies apart.
- Node.js in `.nvmrc` — kept on the latest LTS: Renovate proposes only
  releases whose major has reached LTS, and its patch and minor
  updates arrive at any time, not weekly, and merge by themselves:
  the Mac installs each new LTS the night it ships. An exact Node.js
  in `package.json`'s `engines` follows the same terms, since Renovate
  groups it with `.nvmrc` and merges a group only when every update in
  it may merge. A major of `@types/node` has a branch of its own, so
  its approval never holds a Node.js release back.
- GitHub Actions — minor, patch, pin and digest updates automerged,
  and so are pnpm's own minor and patch updates (`packageManager`)
  and the pinning of any npm dependency to an exact version, but a
  pnpm override written as a range, which stays a range. A major of
  an action has a branch of its own, so its approval never holds a
  minor of the same action back.
  A tool version given as the input of an action is updated but never
  pinned to an image digest, which an input cannot hold.
- `typescript` — a dependency named so, and the override `archunit>typescript`, stay below
  6.1.0: it is declared only where the compiler API is loaded, which TypeScript 7 does not
  export. The compiler itself, the `ts7` alias, stays on its latest.
- Majors — routed through Dependency Dashboard approval: a deliberate
  planning step, not a stream of PRs.[^2] Except Vitest's: vitest and
  `@vitest/*` (`monorepo:vitest`) stay on their latest version, a major
  arriving as one pull request that merges by itself once every check
  of its branch passed.
- Weekly schedule for everything third-party: Monday before 8 AM
  (Europe/Paris, `* 0-7 * * 1`), an eight-hour window, so two of the
  free plan's four-hourly jobs fall in it (`schedule:weekly`'s four
  hours can be missed); vulnerability alerts bypass the schedule (from
  `config:recommended`).
- `osvVulnerabilityAlerts` — vulnerability alerts from `osv.dev` as
  well as GitHub's (an option Renovate marks experimental).
- Security fixes install at once:
  `toolSettings.pnpmMinimumReleaseAgeExcludeSecurityUpdates` makes
  Renovate add the fixed `package@version` to the project's
  `minimumReleaseAgeExclude`, in the fix's own pull request, so pnpm's
  three-day release age does not refuse it; the setup's
  `minimumReleaseAgeExcludePrune: true` drops the entry once the
  lockfile no longer holds that version (docs/consumer-setup.md, part 4).
- Renovate merges, not GitHub (`platformAutomerge: false`): it merges
  only a branch whose every check passed, and needs no repository
  setting for GitHub's own auto-merge. It merges by squash
  (`automergeStrategy: squash`): one commit per update, a linear
  history, the commit signed by GitHub.
- Lock file maintenance runs daily, before 8 AM (`* 0-7 * * *`), and
  is automerged once every check of its branch passed: a transitive
  dependency whose fix is inside its parent's range lands within a
  day. A fix outside that range needs an override, which Renovate does
  not write for pnpm; release-it-config's scheduled `pnpm audit --fix`
  workflow is to write it, and remove it once no longer needed.
- Every Renovate branch is kept up to date with its base
  (`rebaseWhen: behind-base-branch`), so it is tested against the
  current `main` before it merges, with no branch protection asked of
  a project (docs/consumer-setup.md part 3).

## Where Renovate runs

Mend's Renovate app is installed on every repository of the account,
and runs only in those with a Renovate configuration file: the
projects set up to extend the preset. `org-inherited-config.json`,
which the app reads from this repository before each repository's own
configuration, sets `onboarding: false`, so a repository with no
configuration file is skipped and gets no "Configure Renovate" pull
request. The free plan runs one job at a time for the whole account,
so every repository Renovate skips is one less waiting before the set-up
ones. Why, and what was refused: `org-inherited-config.decisions.json`.

## Versioning

One kind of tag: `vX.Y.Z`, **immutable**, created by release-it on
every release; the bump is derived from conventional commits
(`@release-it/conventional-changelog`). Never moved, never deleted.
The repository's tag ruleset, "release tags are immutable", blocks
updating and deleting any `v*` tag; creating one stays allowed, so a
release still tags.

A project extends one exact release,
`github>theodrosyimer/renovate-config#vX.Y.Z`, never a floating major
tag. Renovate's `renovate-config` manager
proposes each later release as a pull request that changes the tag:
it updates a `github>` preset only when its tag is set.[^3]

This repository is the one exception: its own `renovate.jsonc`
extends the preset with no tag, so Renovate reads it from `main`, the
preset as it stands, and never proposes a bump.

## Release flow

Releases run in CI, never locally: every push to `main` runs
`validate`; on success, `release.yml` fires automatically
(`workflow_run` chain — written by release-it-config's setup, the
source of every project's release setup). Re-running a
release = re-run the workflow run from the Actions UI. Locally, only
the dry run is ever used:

```bash
pnpm release:dry
```

Never `pnpm run release -- --dry-run`: pnpm drops the `--dry-run` token
after a script name, `--` or not, so the release would run for real
(measured 2026-10-11 on pnpm 11.22.0, 12.8.1 and 12.11.2).
`release:dry` holds `--dry-run` in its own body, which pnpm does not
parse.

What a CI release does:

1. `before:init` — the shared release configuration must be installed,
   then `renovate-config-validator --strict default.json`: a broken
   preset cannot be _released_ (`.release-it.decisions.json`).
2. release-it bumps (from conventional commits — `fetch-depth: 0` in
   the workflow because a shallow clone silently breaks the bump
   computation) `package.json`'s version, writes `CHANGELOG.md`,
   commits, tags `v${version}`, pushes, creates the GitHub release via
   `GITHUB_TOKEN`.
3. The workflow builds the setup command and publishes it to npm with
   `pnpm publish --access public`, through OIDC trusted publishing.
   The first version is published by hand from its tag: npm cannot
   trust a workflow for a package that does not exist yet.

CI-specific gotchas:

- The `concurrency` group serializes release runs, so two runs never
  compute and tag the same version.
- `GITHUB_TOKEN`-created pushes and tags do **not** trigger other
  workflows: the CI will not run on the release commit. That
  is fine — the same validator already gated the release in
  `before:init`.
- If branch protection on `main` ever requires PRs, the release
  commit push will fail: allow the GitHub Actions bot to bypass the
  rule (ruleset bypass list), or switch the workflow to a GitHub App
  token. Documented here so the first protected-branch failure is a
  lookup, not a debugging session.

## Validation layers

1. **Formatting and lint** — `pnpm format:check` and `pnpm lint:check`
   (the first steps of the CI; `pnpm format` and `pnpm lint`
   fix), configured from `@thyi/oxc-config`'s presets by its
   `oxc-config setup` (`oxfmt.config.ts`, `oxlint.config.ts`). oxfmt
   covers this repo's entire meaningful file set — JSON, JSONC, YAML,
   Markdown, TypeScript — verified including that its JSONC output
   (trailing commas) parses clean through the strict validator.
   `CHANGELOG.md` is ignored (`oxfmt.config.ts`): release-it writes it
   in CI, in a format oxfmt changes, so checking it failed the CI
   after every release.

2. **Release gate** — `before:init` hook (above).
3. **Pre-commit hook** — `.githooks/pre-commit` runs the formatting
   check, the three validator runs (`pnpm check:own`), and the setup command's
   type check, tests and mutation tests before a commit, so the CI does
   not fail on `main` and skip the release. A fresh `pnpm install`
   enables it (`prepare` sets `core.hooksPath`); in an existing clone,
   run `pnpm run prepare` once.
4. **CI** — `.github/workflows/main.yml`, which release-it-config's setup
   writes, runs `pnpm check:own`: the validator with
   `--strict` on every push and PR, covering direct pushes to main and
   Renovate's own PRs. `--strict` fails on migrated/deprecated option
   names instead of warning — catching config-drift before it degrades
   silently in consumers. It then type-checks and tests the setup
   command and builds it (`pnpm build`).
5. The filename is passed **explicitly** in every place: the validator
   auto-detects standard config filenames only, and a preset's
   `default.json` is not one of them — without the argument it
   validates nothing and exits green.

The `renovate` devDependency is pinned exactly (supply-chain policy)
and kept current by Renovate itself: this repo consumes its own preset
(`renovate.jsonc`), so the validator always matches what the Mend app
actually runs, and the workflow's action refs get digest-pinned on the
first run.

## Repo setup checklist (one-time)

- [ ] Namespaces are different on purpose: npm scope `@thyi`
      (package rules, `matchPackageNames`) vs GitHub owner
      `theodrosyimer` (`github>` preset refs — derived from the
      published `@thyi/eslint-config` repository URL). If the GitHub
      owner ever differs, find every preset ref with
      `grep -rn 'github>' --include='*.json*' --include='*.md' .`
- [ ] `pnpm install` (`packageManager` with SHA and `pnpm-lock.yaml`
      already committed; CI uses `pnpm ci`)
- [x] GitHub tag ruleset protecting `v*` (block update + deletion):
      every tag is an immutable release.
- [ ] First release: push to `main` → `validate` green →
      `release.yml` fires and tags the first `vX.Y.Z`

[^1]: https://docs.renovatebot.com/presets-config/#configbest-practices

[^2]: https://safeguard.sh/resources/blog/renovate-bot-config-recipes-2026

[^3]: https://docs.renovatebot.com/modules/manager/renovate-config/
