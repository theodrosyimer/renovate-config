# renovate-config

Shared Renovate preset for all thyi projects — monorepos, published
libraries, standalone apps. Update dependency policy **here, once**;
every consumer receives each release as a Renovate pull request.

## Set up a project

In the project's root, once:

```bash
pnpm dlx @thyi/renovate-config setup
```

Nothing is left to do by hand. The command:

- writes `renovate.jsonc`, extending the preset at one exact release, its own;
- in a pnpm project, adds the release age settings `pnpm-workspace.yaml`
  needs (docs/consumer-setup.md, part 4);
- removes Dependabot's `.github/dependabot.yml`, turns off Dependabot's
  security updates on the project's GitHub repository and closes
  Dependabot's pull requests;
- prints what it did.

It refuses, writing nothing, a project whose Renovate configuration
does not extend the preset: assess that configuration first. Run
again, it writes nothing it already wrote. Its words are
`src/renovate/contracts/command-line.ts`.

The file it writes (`v1.0.0` stands for its release):

```jsonc
// renovate.jsonc
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>theodrosyimer/renovate-config#v1.0.0"],
}
```

A change not released yet runs from this repository's clone, in the
project's root:

```bash
node --conditions=@repo/source ~/dev/projects/personal/renovate-setup/src/cli.ts setup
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
  (`security:minimumReleaseAgeNpm`), weekly lockfile maintenance.[^1]
- `:pinAllExceptPeerDependencies` — pins everything to exact versions
  (supply-chain policy) while keeping `peerDependencies` as ranges,
  which published libraries require. Safe across monorepos, libraries
  and apps.
- Own packages, **listed by name** in `default.json`'s first package
  rule (`@thyi/eslint-config`, `@thyi/oxc-config`, and this preset's
  own releases, `theodrosyimer/renovate-config`) — grouped into one
  PR, **no cooldown** (we published them), no schedule, automerged once
  every check of the branch passed. This is the "publish a config → consumers are
  updated within one Renovate run" path. A package joins by adding its
  name to the list; a name acts only where a project declares the
  package and a registry serves it. A major still waits for approval
  on the Dependency Dashboard (docs/decision-log.md D-10).
- Third-party `devDependencies` patch/minor — automerged; CI is the
  gate. So is every pnpm catalog entry (`pnpm.catalog.*`), runtime
  packages included, since a catalog does not tell development
  dependencies apart (docs/decision-log.md D-8).
- Node.js in `.nvmrc` — kept on the latest LTS: Renovate proposes only
  releases whose major has reached LTS, and its patch and minor
  updates arrive at any time and merge by themselves
  (docs/decision-log.md D-16, D-17).
- Majors — routed through Dependency Dashboard approval: a deliberate
  planning step, not a stream of PRs.[^2]
- Weekly schedule (Europe/Paris) for everything third-party;
  vulnerability alerts bypass the schedule (from
  `config:recommended`).
- `osvVulnerabilityAlerts` — vulnerability alerts from `osv.dev` as
  well as GitHub's (an option Renovate marks experimental).
- Renovate merges, not GitHub (`platformAutomerge: false`): it merges
  only a branch whose every check passed, and needs no repository
  setting for GitHub's own auto-merge. It merges by squash
  (`automergeStrategy: squash`): one commit per update, a linear
  history, the commit signed by GitHub. Both from alchemy-setup
  (docs/decision-log.md D-6).
- The weekly lock file maintenance (`config:best-practices`) is
  automerged once every check of its branch passed, as alchemy-setup's is
  (docs/decision-log.md D-7).
- Every Renovate branch is kept up to date with its base
  (`rebaseWhen: behind-base-branch`), so it is tested against the
  current `main` before it merges (docs/decision-log.md D-8), with no
  branch protection asked of a project (docs/consumer-setup.md part 3,
  D-14).

## Versioning

One kind of tag: `vX.Y.Z`, **immutable**, created by release-it on
every release; the bump is derived from conventional commits
(`@release-it/conventional-changelog`). Protected by a GitHub tag
ruleset matching `v*`. Never moved, never deleted.

A project extends one exact release,
`github>theodrosyimer/renovate-config#vX.Y.Z`, never a floating major
tag (docs/decision-log.md D-9). Renovate's `renovate-config` manager
proposes each later release as a pull request that changes the tag:
it updates a `github>` preset only when its tag is set.[^3]

This repository is the one exception: its own `renovate.jsonc`
extends the preset with no tag, so Renovate reads it from `main` and
never proposes a bump. Pinned to its own release, every merged bump
would be a `chore` push to `main`, which cuts another release
(docs/decision-log.md D-5), without end.

## Release flow

Releases run in CI, never locally: every push to `main` runs
`validate`; on success, `release.yml` fires automatically
(`workflow_run` chain — written by release-it-config's setup,
docs/decision-log.md D-15). Re-running a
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

1. `before:init` — `renovate-config-validator --strict default.json`:
   a broken preset cannot be _released_.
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
  workflows: `validate.yml` will not run on the release commit. That
  is fine — the same validator already gated the release in
  `before:init`.
- If branch protection on `main` ever requires PRs, the release
  commit push will fail: allow the GitHub Actions bot to bypass the
  rule (ruleset bypass list), or switch the workflow to a GitHub App
  token. Documented here so the first protected-branch failure is a
  lookup, not a debugging session.

## Validation layers

1. **Formatting** — `oxfmt --check` (first step in `validate.yml`;
   `.oxfmtrc.json` pins the style, `pnpm fmt` fixes). oxfmt covers
   this repo's entire meaningful file set — JSON, JSONC, YAML,
   Markdown — verified including that its JSONC output (trailing
   commas) parses clean through the strict validator. `oxlint` is
   deliberately absent: there is no JS/TS here to lint. `CHANGELOG.md`
   is ignored (`.oxfmtrc.json`): release-it writes it in CI, in a format
   oxfmt changes, so checking it failed `validate` after every release.

   Shared-config migration (pending): `.oxfmtrc.json` has **no
   `extends`** (verified against oxfmt 0.64.0's
   `configuration_schema.json` — the key does not exist). The
   sharing mechanism is the `-c/--config=PATH` flag, which accepts
   `.json/.jsonc/.ts/.js/...` and provably applies a config from
   inside `node_modules` (probe: quote style + semicolons flipped).
   Once `@thyi/oxc-config` publishes its `oxfmt` export:
   `pnpm add -D -E @thyi/oxc-config`, then point the scripts at it —
   `"fmt": "oxfmt -c node_modules/@thyi/oxc-config/oxfmt.js ."` —
   and delete `.oxfmtrc.json`. Blocked at scaffold time: the package
   is not on the registry yet (404 verified).

2. **Release gate** — `before:init` hook (above).
3. **Pre-commit hook** — `.githooks/pre-commit` runs the formatting
   check, both validator runs, and the setup command's type check and
   tests (`pnpm check`) before a commit, so `validate` does
   not fail on `main` and skip the release. A fresh `pnpm install`
   enables it (`prepare` sets `core.hooksPath`); in an existing clone,
   run `pnpm run prepare` once.
4. **CI** — `.github/workflows/validate.yml` runs the validator with
   `--strict` on every push and PR, covering direct pushes to main and
   Renovate's own PRs. `--strict` fails on migrated/deprecated option
   names instead of warning — catching config-drift before it degrades
   silently in consumers. It then type-checks and tests the setup
   command (`pnpm check`) and builds it (`pnpm build`).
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
- [ ] GitHub tag ruleset protecting `v*` (block update + deletion):
      every tag is an immutable release.
- [ ] First release: push to `main` → `validate` green →
      `release.yml` fires and tags the first `vX.Y.Z`

[^1]: https://docs.renovatebot.com/presets-config/#configbest-practices

[^2]: https://safeguard.sh/resources/blog/renovate-bot-config-recipes-2026

[^3]: https://docs.renovatebot.com/modules/manager/renovate-config/
