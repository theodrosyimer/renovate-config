# renovate-setup — plan

This file MUST contain the work not done yet — the goal, the steps still open with their status,
the order of work and which item is next, their design, the owner's rulings — and it MUST NOT
contain a step that is done, its design, or what one run or session leaves for the next, which is
`handoff.md`'s.

## The goal

The one-time setup that configures Renovate in every one of the owner's projects, the same for
every project (owner, 2026-12-09): a shared Renovate preset every project extends, and one script
that sets a project up to extend it. Most of the owner's projects are pnpm monorepos (owner,
2026-12-09), so the preset is written for them first.

The local npm registry is a repository of its own, `~/dev/projects/personal/verdaccio-setup`
(owner, 2026-12-09): this one holds what Renovate reads, that one a service that runs.

## Its contract

What a project can do with this repository is its contract, explicit for agents and humans
alike, never how it works inside (owner, 2026-12-09), recorded and documented as the owner's
convention for a package's contract says
(`programming/20261209185732-package-contract-and-its-reference.md` in the notes vault, copied to
claude-code's `rules/package-contract-and-its-reference.md`): recorded as data, every part
described in the record itself, a test that refuses a change nobody meant, and a contract
reference (`docs/contract-reference.md`) generated from the record alone.

The script is the only entry a project uses (owner, 2026-12-09); no other command is offered.
What a project can do:

- **Set itself up, once**, by running the script: its command line, its options, the files it
  writes (the project's `renovate.jsonc`, extending the preset, and the `pnpm-workspace.yaml`
  keys `docs/consumer-setup.md` requires), its exit codes. It installs nothing: Renovate reads the
  preset from GitHub.
- **Then receive the updates the preset promises**: which are grouped, which wait and how long,
  which merge by themselves, and which of the owner's packages arrive the day they are published
  (the list of `matchPackageNames`).
- **Choose how it follows the preset**: `#v1`, which follows every release of the first major,
  or an exact `#vX.Y.Z`.

What a project does by hand is not the contract, but it is written down: installing the Mend
app and marking the required status checks (`docs/consumer-setup.md`, parts 2 and 3). This
repository's `AGENTS.md` routes to that page, and the script prints those steps when it ends.

## Next

1. Step 1: move the preset here.
2. Step 2: the rest of the alignment with alchemy-setup's `renovate.json`.
3. Step 4: the setup script.
4. Step 5: the GitHub repository and the first release.
5. Step 6: every project uses it; alchemy-setup right after the release.

## The steps

| #   | Step | Status |
| --- | ---- | ------ |
| 1   | **The preset moves here** from `~/dev/templates/dev-config/renovate/`, its history kept | not started |
| 2   | **What is left of the alignment** with alchemy-setup's `renovate.json` | waits on the owner's rulings |
| 4   | **The setup script**, the only entry, with its recorded contract and its contract reference | not started |
| 5   | **On GitHub, released** | not started |
| 6   | **Every project uses it**: alchemy-setup, edec, then each of the owner's projects | waits on steps 4 and 5 |

## Step 1 in detail

The preset is `@thyi/renovate-config` in `~/dev/templates/dev-config/renovate/` (the templates
repository, `git@github.com:theodrosyimer/templates.git`): `default.json`, `renovate.jsonc` (it
consumes its own preset), `README.md`, `docs/consumer-setup.md`, `docs/decision-log.md` (D-1 to
D-7), `.release-it.json`, `.github/workflows/validate.yml` and `release.yml`, `package.json`,
`pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.oxfmtrc.json`, `.nvmrc`.

- **Its history comes with it**: `git subtree split --prefix=dev-config/renovate` in
  `~/dev/templates`, then that branch pulled here; the folder then leaves the templates
  repository, with a pointer to this one.
- **The name changes**: the files say `github>theodrosyimer/renovate-config#v1`
  (`default.json`'s description, `README.md`, `docs/consumer-setup.md`, `renovate.jsonc`); they
  become `github>theodrosyimer/renovate-setup#v1`. Find each with
  `rg -n 'renovate-config' --hidden` here after the move. No project extends it yet: the only
  configuration that names it is its own `renovate.jsonc` (searched 2026-12-09 under
  `~/dev/projects` and `~/dev/templates`), and the GitHub repository does not exist
  (`gh repo view theodrosyimer/renovate-config`: "Could not resolve to a Repository",
  2026-12-09).
- **What it holds today, measured 2026-12-09**: its own packages are a list,
  `"matchPackageNames": ["@thyi/eslint-config", "@thyi/oxc-config"]` (templates `4d6d2e7`); it
  took `osvVulnerabilityAlerts`, `platformAutomerge: false` and `automergeStrategy: squash` from
  alchemy-setup (templates `b932421`, D-6), and automerges lock file maintenance (templates
  `c70d743`, D-7). `renovate-config-validator --strict default.json`
  (renovate 44.39.2) passes.

## Step 2 in detail

Nothing is removed from alchemy-setup's `renovate.json` before it is assessed (owner,
2026-12-09). The comparison is made, and the preset has taken what alchemy-setup proved for
every project (D-6). Left, each the owner's to rule on:

1. **Catalog entries are never automerged by the preset.** In a monorepo, a catalog entry has its
   own dependency type, `pnpm.catalog.<name>`, never `devDependencies`
   (docs.renovatebot.com/modules/manager/npm, "Dependency types"), so the preset's rule for
   third-party development dependencies matches nothing a project declares through `catalog:`,
   which the owner's monorepos do (alchemy-setup: `"zod": "catalog:"`). A catalog does not say
   whether an entry is a development dependency: a rule for catalogs automerges every package
   it lists, as alchemy-setup's group "the gate and CI" does for every npm package. What
   `<name>` is for the default catalog is not verified.
2. **Whether every project's `main` requires up-to-date branches**: if so, `rebaseWhen:
   behind-base-branch` joins the preset (D-7, "Not yet") and `docs/consumer-setup.md` part 3
   asks for that protection. Without it, Renovate's `auto` rebases a pull request that waits
   for the owner only on a conflict, as alchemy-setup measured.
3. **What alchemy-setup keeps as its own once it extends the preset**: `group:allNonMajor`, the
   group "the gate and CI" (never the Ansible side), the custom manager for `# renovate:`
   comments, its top-level three-day `minimumReleaseAge` (not taken by the preset, D-6), and
   `rebaseWhen` unless item 2 moves it. Its reasons:
   `infra/ansible/docs/agents/renovate-automerge.md` in alchemy-setup. Lock file automerge
   moved to the preset (templates `c70d743`, D-7).
4. **Two of the preset's settings to check against alchemy-setup before it extends it**:
   whether `schedule:weekly` also holds back the rebases `rebaseWhen: behind-base-branch` asks
   for, which alchemy-setup's landing script waits on (not verified; alchemy-setup would then set
   its own schedule); and whether `:pinAllExceptPeerDependencies` pins its
   `"engines": { "node": ">=24.14.1" }` (not verified).

From Renovate's minimum-release-age page (docs.renovatebot.com/key-concepts/minimum-release-age,
read 2026-12-09), for monorepos: Renovate hands pnpm the cooldown of the repository's
configuration, never one set in `packageRules`; pnpm refuses a version younger than its own
cooldown unless the workspace's `minimumReleaseAgeExclude` names the package, so the owner's
packages reach a monorepo the day they are published only with that key, which
`docs/consumer-setup.md` asks for; lock file maintenance regenerates the whole `pnpm-lock.yaml`
with the larger cooldown and no exclusion. `config:best-practices` sets its npm cooldown in
`packageRules` (`security:minimumReleaseAgeNpm`, renovate 44.39.2), so pnpm uses its own.
Renovate reads the registries a `pnpm-workspace.yaml` declares (`registry`, `registries`, pnpm
11 and later), the token still from `.npmrc` or `hostRules`
(docs.renovatebot.com/getting-started/private-packages, "pnpm"): how a project reaches
`verdaccio-setup`'s registry.

## Step 6 in detail

Every project extends the preset (owner, 2026-12-09), each set up by the script:

- **alchemy-setup right after the first release**: until then its `renovate.json` is a separate
  copy that can drift, for a short time only (owner, 2026-12-09); it then extends the preset and
  keeps only its own rules (step 2, item 3).
- **edec**: `github.com/theodrosyimer/edec`, a pnpm monorepo whose `pnpm-workspace.yaml`
  declares a catalog, with no Renovate configuration today (no `renovate.json*` or
  `.renovaterc*` in its first three folder levels, 2026-12-09).
- **Then each of the owner's projects on GitHub**, as it is next worked on.

## Open before it is written

1. **What the record holds, for `@thyi/contract` to render**: the script's command line and the
   preset's promises (each package rule's `description`). The tool `@thyi/contract`
   (`contract generate`, `contract check`; owner, 2026-12-09) is extracted from alchemy-setup's
   generator, which renders a record of JSON Schemas and plain data (alchemy-setup's plan,
   step 7); this repository uses it once it exists.
2. **Where the owner's own tools are published**: npm, or the owner's Verdaccio on the server
   (`verdaccio-setup`); the Mac's Verdaccio alone is reached neither by the Mend-hosted app nor
   by GitHub's runners. Each tool is a development dependency of each project that uses it,
   kept current by Renovate (the owner's ruling below), so it must be on a registry both reach.
   Today `@thyi/glossary` is on no registry (`pnpm view`: 404) and in no project's
   `package.json`; it is installed globally on the Mac and run by alchemy-setup's pre-commit
   hook. Each tool joins the preset's list of own packages once published.

## The owner's rulings

- The preset and the registry are two repositories, `renovate-setup` and `verdaccio-setup`
  (2026-12-09).
- The preset's own packages are an explicit list, not the whole `@thyi` scope; any package may
  join it (2026-12-09).
- Nothing is removed from a project's Renovate configuration before it is assessed against the
  preset (2026-12-09).
- Every project extends the preset (option A), edec and alchemy-setup included; a project's own
  copy of the configuration lasts a short time only (2026-12-09).
- This repository is the one-time setup that configures Renovate in every project. Its only
  entry is one script; what a project can do with it, never how it works, is its contract,
  recorded and documented as a package's is (2026-12-09).
- What a project does by hand is documented and routed from `AGENTS.md` (2026-12-09).
- The owner's tools (`@thyi/glossary`, `@thyi/note-copies`, `@thyi/contract`) are
  installed per project, as development dependencies Renovate keeps current, never globally
  on the Mac: each project pins the version that checked it, a new version is a pull request
  its checks test, and CI runs the same version as the hook (`pnpm exec <tool>`) (2026-12-09).
