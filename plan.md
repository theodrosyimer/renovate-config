# renovate-setup — plan

This file MUST contain the work not done yet — the goal, the steps still open with their status,
the order of work and which item is next, their design, the owner's rulings — and it MUST NOT
contain a step that is done, its design, or what one run or session leaves for the next, which is
`handoff.md`'s.

## The goal

One source of truth for how every one of the owner's projects keeps its dependencies current with
Renovate, the same for every project (owner, 2026-12-09): the shared Renovate preset, and one
simple way to set Renovate up in a new project. Most of the owner's projects are pnpm monorepos
(owner, 2026-12-09), so the preset is written for them first.

The local npm registry is a repository of its own, `~/dev/projects/personal/verdaccio-setup`
(owner, 2026-12-09): this one holds what Renovate reads, that one a service that runs.

## Its contract

What this repository lets a project do is its contract, explicit for agents and humans alike
(owner, 2026-12-09), as the owner's convention for a package's contract says
(`programming/20261209185732-package-contract-and-its-reference.md` in the notes vault, copied to
claude-code's `rules/package-contract-and-its-reference.md`): one contract, recorded as data,
every part described in the record itself, a test that refuses a change nobody meant, and a
contract reference (`docs/contract-reference.md`) generated from the record alone. What it holds:

- **The presets a project can extend**, each by the reference it is extended with
  (`github>theodrosyimer/renovate-setup#v1`), and what each promises: which updates are grouped,
  which wait, which merge by themselves.
- **The owner's packages** the preset keeps current without a cooldown (the list of
  `matchPackageNames`).
- **The setup of a new project** (step 4): its command line, its options, the files it writes,
  its exit codes.
- **The versions**: what `v1` follows, and what a new major means for a project.

What a project does by hand is not the contract, and the reference links to it: installing the
Mend app, marking the required status checks (`docs/consumer-setup.md`, parts 2 and 3).

The generator and the check are alchemy-setup's today
(`packages/gates/src/traceability/generate-contract-reference/` and
`packages/gates/src/modularity/package-contract/` there); used here, they become a tool both
repositories call, as `@thyi/note-copies` is for the vault copies: how is open below.

## Next

1. Step 1: move the preset here.
2. Step 2: assess the preset against alchemy-setup's `renovate.json`, monorepos first.
3. Step 3: the owner rules on each line of the assessment; then the preset, and alchemy-setup's
   `renovate.json`, change as ruled.
4. Step 4: one way to set Renovate up in a new project.
5. Step 5: the GitHub repository and the first release.
6. Step 6: every project uses it, edec first.

## The steps

| #   | Step | Status |
| --- | ---- | ------ |
| 1   | **The preset moves here** from `~/dev/templates/dev-config/renovate/`, its history kept | not started |
| 2   | **The assessment**: every setting of the preset and of alchemy-setup's `renovate.json`, side by side | not started |
| 3   | **The owner's rulings applied**, to the preset and to alchemy-setup | waits on step 2 |
| 4   | **A new project set up in one step** | not started |
| 5   | **On GitHub, released** | not started |
| 6   | **Every project uses it**: edec, alchemy-setup, then each of the owner's projects | waits on steps 4 and 5 |

## Step 1 in detail

The preset is `@thyi/renovate-config` in `~/dev/templates/dev-config/renovate/` (the templates
repository, `git@github.com:theodrosyimer/templates.git`): `default.json`, `renovate.jsonc` (it
consumes its own preset), `README.md`, `docs/consumer-setup.md`, `docs/decision-log.md` (D-1 to
D-5), `.release-it.json`, `.github/workflows/validate.yml` and `release.yml`, `package.json`,
`pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.oxfmtrc.json`, `.nvmrc`.

- **Its history comes with it**: `git subtree split --prefix=dev-config/renovate` in
  `~/dev/templates`, then that branch pulled here; the folder then leaves the templates
  repository, with a pointer to this one.
- **The name changes**: every project extends the preset by its repository's name. The files say
  `github>theodrosyimer/renovate-config#v1` (`default.json`'s description, `README.md`,
  `docs/consumer-setup.md`, `renovate.jsonc`); they become
  `github>theodrosyimer/renovate-setup#v1`. Find each with
  `rg -n 'renovate-config' --hidden` here after the move. No project extends it yet: the only
  configuration that names it is its own `renovate.jsonc` (searched 2026-12-09 under
  `~/dev/projects` and `~/dev/templates`), and the GitHub repository does not exist
  (`gh repo view theodrosyimer/renovate-config`: "Could not resolve to a Repository",
  2026-12-09).
- **What it holds today, measured 2026-12-09**: its own packages are a list,
  `"matchPackageNames": ["@thyi/eslint-config", "@thyi/oxc-config"]` (templates `4d6d2e7`),
  the two published on npm (3.2.0 and 4.2.0, `pnpm view`); a package joins by adding its name.
  `renovate-config-validator --strict default.json` (renovate 44.39.2) passes.

## Step 2 in detail

Nothing is removed from alchemy-setup's `renovate.json` before this assessment (owner,
2026-12-09). For each setting of either file: what it does, its reason where one is recorded
(alchemy-setup's: `infra/ansible/docs/agents/renovate-automerge.md` in alchemy-setup, the owner's
rulings of 2026-12-07 and 2026-12-08; the preset's: `docs/decision-log.md`), and whether the
preset should take it, alchemy-setup should keep it as its own, or it goes. Best practices the
two may both have missed are part of it.

The settings alchemy-setup has and the preset lacks (read 2026-12-09):
`osvVulnerabilityAlerts`, `platformAutomerge: false`, `rebaseWhen: behind-base-branch`,
`automergeStrategy: squash`, automerged lock file maintenance, a top-level `minimumReleaseAge`
of 3 days (the preset's comes from `config:best-practices`, for npm only), `group:allNonMajor`,
the group "the gate and CI", and a custom manager for versions under a `# renovate:` comment.
The preset has, and alchemy-setup lacks: `:pinAllExceptPeerDependencies`, `:semanticCommits`,
`schedule:weekly`, the rule for the owner's own packages, and automerged patch and minor updates
of third-party development dependencies.

### Monorepos first

From Renovate's own pages (read 2026-12-09):

- **A catalog entry has its own dependency type**, `pnpm.catalog.<name>`, never `devDependencies`
  (docs.renovatebot.com/modules/manager/npm, "Dependency types"). The preset's rule for
  third-party development dependencies matches on `matchDepTypes: ["devDependencies"]`, so it
  matches nothing a project declares through `catalog:`, which the owner's monorepos do
  (alchemy-setup: `"zod": "catalog:"`). What `<name>` is for the default catalog is not
  verified.
- **Renovate hands pnpm the cooldown of the repository's configuration, never one set in
  `packageRules`**, and pnpm refuses a version younger than it unless the workspace's
  `minimumReleaseAgeExclude` names the package
  (docs.renovatebot.com/key-concepts/minimum-release-age): the owner's packages reach a monorepo
  the day they are published only with that key in its `pnpm-workspace.yaml`, which
  `docs/consumer-setup.md` already asks for.
- **Lock file maintenance regenerates the whole `pnpm-lock.yaml`** with the larger cooldown and
  no exclusion (same page).
- **Renovate reads the registries a `pnpm-workspace.yaml` declares** (`registry`, `registries`,
  pnpm 11 and later) for member `package.json` files and for catalogs; the token still comes from
  `.npmrc` or `hostRules` (docs.renovatebot.com/getting-started/private-packages, "pnpm"). This
  is how a project reaches `verdaccio-setup`'s registry.

## Step 4 in detail

What a new project needs, which Renovate itself cannot write: its `renovate.jsonc` extending the
preset, and the `pnpm-workspace.yaml` keys `docs/consumer-setup.md` requires
(`minimumReleaseAgeExclude` for the owner's packages).

## Step 6 in detail

The preset is the Renovate part of the owner's process, used by edec and every other project
(owner, 2026-12-09), each set up by step 4's one way:

- **edec first**: `github.com/theodrosyimer/edec`, a pnpm monorepo whose `pnpm-workspace.yaml`
  declares a catalog, with no Renovate configuration today (no `renovate.json*` or
  `.renovaterc*` in its first three folder levels, 2026-12-09). The monorepo findings of step 2
  apply to it whole.
- **alchemy-setup** once step 3 has applied the owner's rulings to its `renovate.json`.
- **Then each of the owner's projects on GitHub**, as it is next worked on.

## Open before it is written

1. **A project extends the preset, or the setup copies the configuration into it.** Extending:
   one change here reaches every project on Renovate's next run, and Renovate reads this
   repository on every run. Copying: no project reads this repository after its setup, and each
   drifts from the next change on. The preset's README promises the first ("Update dependency
   policy here, once; every consumer picks it up on its next Renovate run").
2. **How the contract's generator and check reach this repository**: extracted from
   alchemy-setup's `packages/gates` into a tool of their own, or another way.
3. **How a new project is set up**: a command this repository ships, or the Mend app's inherited
   config. Inherited config needs a repository named exactly `renovate-config` holding
   `org-inherited-config.json`, and the app installed on it
   (docs.renovatebot.com/mend-hosted/hosted-apps-config, "Inherited config"); this repository is
   `renovate-setup`, so it would take a second, small repository. Whether it applies to a
   personal account and not only to an organization is not verified.
4. **Where the owner's own tools are published**, so Renovate keeps `@thyi/glossary` and
   `@thyi/note-copies` current like `@thyi/eslint-config` and `@thyi/oxc-config`: npm, the
   owner's Verdaccio (`verdaccio-setup`), or not at all. Today `@thyi/glossary` is on no
   registry (`pnpm view`: 404) and in no project's `package.json`; it is installed globally on
   the Mac and run by alchemy-setup's pre-commit hook. Published and declared, each project would
   pin its version, a new version would arrive as a pull request its checks test, and
   `glossary check` could run in CI.

## The owner's rulings

- The preset and the registry are two repositories, `renovate-setup` and `verdaccio-setup`
  (2026-12-09).
- The preset's own packages are an explicit list, not the whole `@thyi` scope; any package may
  join it (2026-12-09).
- Nothing is removed from a project's Renovate configuration before it is assessed against the
  preset (2026-12-09).
- The preset is the Renovate part of the owner's process: edec and every other project use it
  (2026-12-09).
- This repository is the one-time setup that configures Renovate in every project, and what it
  lets a project do is an explicit contract, recorded and documented as a package's is
  (2026-12-09).
