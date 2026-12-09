# renovate-config

Shared Renovate preset for all thyi projects — monorepos, published
libraries, standalone apps. Update dependency policy **here, once**;
every consumer picks it up on its next Renovate run.

Consumers need exactly one file (see
[docs/consumer-setup.md](docs/consumer-setup.md)):

```jsonc
// renovate.jsonc
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>theodrosyimer/renovate-config#v1"],
}
```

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
  rule (`@thyi/eslint-config`, `@thyi/oxc-config`) — grouped into one
  PR, **no cooldown** (we published them), no schedule, automerged once
  required checks pass. This is the "publish a config → consumers are
  updated within one Renovate run" path. A package joins by adding its
  name to the list; a name acts only where a project declares the
  package and a registry serves it.
- Third-party `devDependencies` patch/minor — automerged; CI is the
  gate. So is every pnpm catalog entry (`pnpm.catalog.*`), runtime
  packages included, since a catalog does not tell development
  dependencies apart (docs/decision-log.md D-8).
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
  automerged once required checks pass, as alchemy-setup's is
  (docs/decision-log.md D-7).
- Every Renovate branch is kept up to date with its base
  (`rebaseWhen: behind-base-branch`), so it is tested against the
  current `main` before it merges; every project's `main` requires
  up-to-date branches (docs/consumer-setup.md part 3,
  docs/decision-log.md D-8).

## Versioning

Two kinds of tags, following the GitHub Actions convention
(actions/toolkit `action-versioning.md`[^3]):

- `vX.Y.Z` — **immutable**. Created by release-it on every release;
  the bump is derived from conventional commits
  (`@release-it/conventional-changelog`). Protected by a GitHub tag
  ruleset matching `v[0-9]*.[0-9]*.[0-9]*`. Never moved, never
  deleted.
- `v1`, `v2`, … — **floating**. Moved by the `after:release` hook onto
  the latest release of that major (`git tag --force` +
  `git push --force`). Deliberately excluded from the ruleset — it
  must move.

### Why `--force` is safe here

- Tags are pointers: every commit `v1` ever pointed to stays reachable
  through the immutable `vX.Y.Z` tags. Nothing becomes unreachable.
- Single writer: only the release hook writes `v1`. The races that
  force-push protects against cannot occur.
- `--force-with-lease` is deliberately **not** used: its bare form
  leases against remote-tracking refs, which do not exist for tags —
  it would be safety theater, not safety.
- Breaking changes never reach `#v1` consumers: a `feat!:` commit
  bumps to `v2.0.0` and the hook creates `v2` instead of moving `v1`.
  Opting into a new major is an explicit one-line consumer edit.
- Renovate resolves `#v1` through the GitHub API on every run — no
  clone, no stale-tag risk on the consumer side.

### Clones of this repo

`git fetch` refuses to update a moved tag by default (client-side
protection against _someone else_ moving tags — here the mover is us).
In each clone of **this repo only**, allow force-updates for the
floating tag alone:

```bash
git config --add remote.origin.fetch '+refs/tags/v1:refs/tags/v1'
```

Scoped to `v1`; all other tags keep the default clobber protection.
Add a matching line when `v2` exists (refspec patterns allow a single
`*` and no character classes, so bare major tags cannot be matched
generically). `--add` is load-bearing — without it the default branch
refspec is _replaced_ and fetch stops updating branches. Verify:
`git config --get-all remote.origin.fetch` must show two lines.

## Release flow

Releases run in CI, never locally: every push to `main` runs
`validate`; on success, `release.yml` fires automatically
(`workflow_run` chain — same shape as the package repos' pipeline,
minus all npm/OIDC steps since nothing publishes here). Re-running a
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
   computation), writes `CHANGELOG.md`, commits, tags `v${version}`,
   pushes, creates the GitHub release via `GITHUB_TOKEN`.
3. `after:release` — moves the floating major tag:
   `git tag --force vN v${version}` + `git push origin --force vN`.
   `--force` creates the tag when absent, so the first release needs
   no special case, and reruns are idempotent (both commands converge
   to the same state for the same version).

Major extraction uses `$(echo '${version}' | cut -d . -f 1)` rather
than shell parameter expansion: release-it interpolates `${...}`
placeholders itself before the shell runs, so `${version%%.*}` would
collide with release-it's templating.

CI-specific gotchas:

- The `concurrency: release` group serializes runs — it is what
  _enforces_ the single-writer premise of the `--force` safety
  argument (docs/decision-log.md D-2), not just an optimization.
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
   deliberately absent: there is no JS/TS here to lint.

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
3. **CI** — `.github/workflows/validate.yml` runs the validator with
   `--strict` on every push and PR, covering direct pushes to main and
   Renovate's own PRs. `--strict` fails on migrated/deprecated option
   names instead of warning — catching config-drift before it degrades
   silently in consumers.
4. The filename is passed **explicitly** in both places: the validator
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
- [ ] Install the Mend Renovate GitHub App and include this repo
- [ ] GitHub tag ruleset protecting `v[0-9]*.[0-9]*.[0-9]*`
      (block update + deletion). **Do not** use a blanket `v*`
      pattern — it would block the floating-tag move and every release
      would fail in `after:release`.
- [ ] Never create a GitHub release on a bare major tag (`v1`): with
      release immutability enabled, a release would lock the tag and
      make it unmovable. Releases exist only on `vX.Y.Z`.
- [ ] First release: push to `main` → `validate` green →
      `release.yml` fires (bootstraps `v1` automatically —
      `git tag --force` creates when absent)

[^1]: https://docs.renovatebot.com/presets-config/#configbest-practices

[^2]: https://safeguard.sh/resources/blog/renovate-bot-config-recipes-2026

[^3]: https://github.com/actions/toolkit/blob/main/docs/action-versioning.md
