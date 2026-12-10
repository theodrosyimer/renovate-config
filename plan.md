# renovate-config — plan

This file MUST contain the work not done yet — the goal, the steps still open with their status,
the order of work and which item is next, their design, the owner's rulings — and it MUST NOT
contain a step that is done, its design, or what one run or session leaves for the next, which is
`handoff.md`'s.

## The goal

The one-time setup that configures Renovate in every one of the owner's projects, the same for
every project (owner, 2026-12-09): a shared Renovate preset every project extends, and one script
that sets a project up to extend it. Most of the owner's projects are pnpm monorepos (owner,
2026-12-09), so the preset is written for them first.

The repository is `github.com/theodrosyimer/renovate-config` (renamed from `renovate-setup`,
owner, 2026-12-10); its clone on the Mac is still `~/dev/projects/personal/renovate-setup`.

The npm registry is a repository of its own, `~/dev/projects/personal/verdaccio-setup` (owner,
2026-12-09): this one holds what Renovate reads, that one a service that runs, on the Mac now and
on a server once the owner has one (verdaccio-setup's plan, step 3).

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
  writes (the project's `renovate.jsonc`, extending the preset at an exact release, and the
  `pnpm-workspace.yaml` keys `docs/consumer-setup.md` requires), its exit codes. It installs
  nothing: Renovate reads the preset from GitHub.
- **Have Renovate alone open its dependency pull requests**: the script turns off Dependabot's
  security updates on the project's GitHub repository and closes the pull requests Dependabot
  already opened (owner, 2026-12-10), so a vulnerability fix never arrives twice (step 4).
- **Follow the preset at an exact release, always**:
  `github>theodrosyimer/renovate-config#vX.Y.Z` (decision log D-9). Each new release arrives as
  a pull request that merges by itself once the project's checks pass, a major waiting for the
  Dependency Dashboard (D-10). The script writes `github>`, never `local>`, which Renovate never
  updates.
- **Then receive the updates the preset promises**: which are grouped, which wait and how long,
  which merge by themselves, and which of the owner's packages arrive the day they are published
  (the list of `matchPackageNames`).

What a project does by hand is not the contract, but it is written down: installing the Mend
app and marking the required status checks (`docs/consumer-setup.md`, parts 2 and 3). This
repository's `AGENTS.md` routes to that page, and the script prints those steps when it ends.

## Next

1. Step 6: every project uses it, alchemy-setup first, once the owner rules on what its
   `renovate.json` keeps (alchemy-setup's plan, step 8): the command refuses a configuration that
   does not extend the preset.
2. Step 4: the command's contract recorded, once `@thyi/contract` is published.
3. Step 8: the command published, through `release-it-config`'s setup.
4. Step 7: the preset ignores the commits `@thyi/contract`'s workflow pushes, once that tool is
   released.

## The steps

| #   | Step                                                                                           | Status                                                                                        |
| --- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 4   | **The setup command's contract**, recorded, and its contract reference generated               | the command is built (`src/renovate/prd.json`, every slice `done`); waits on `@thyi/contract` |
| 6   | **Every project uses it**: alchemy-setup, edec, then each of the owner's projects              | runnable from the clone; waits on the owner's rulings for alchemy-setup                       |
| 7   | **The preset ignores `@thyi/contract`'s commits** on Renovate's branches (`gitIgnoredAuthors`) | waits on `@thyi/contract`'s release                                                           |
| 8   | **The setup command published** to npm and to the owner's Verdaccio                            | waits on `release-it-config`'s setup                                                          |

## Step 4 in detail

`@thyi/contract` is on no registry (`pnpm view @thyi/contract`: 404, 2026-12-10). Once it is, as
claude-code's `rules/package-contract-and-its-reference.md` says: `contract setup` here,
`src/index.ts`'s `getContractJsonSchemas` returning `COMMAND_LINE`, `PRESET` and
`PROJECT_LAYOUT` (the contract's three files under `src/renovate/contracts/`) and the preset's
promises (each package rule's `description`, open item 1 below), `pnpm contract:record`, the
stability test, and `docs/contract-reference.md` generated, which `README.md` then links in place
of `command-line.ts`.

## Step 8 in detail

A project runs `pnpm dlx @thyi/renovate-config setup` (owner, 2026-12-10), so the package is
published, its `bin` `renovate-config` pointing at `dist/cli.js`, built by `pnpm build`. Today
`package.json` is `private: true`, and `.release-it.json`'s npm plugin bumps `package.json`'s
version on each release (`publish: false`), so the command writes the release it is
(`src/cli.ts` reads its own version). Publishing changes the release pipeline, whose setup is
`release-it-config`'s (the owner's ruling below): `private` goes, `npm.publish` turns on, the
workflow publishes the built `dist/`, to npm and to the owner's Verdaccio.

## Step 6 in detail

Every project extends the preset (owner, 2026-12-09), each set up by the script:

- **alchemy-setup right after the first release** (alchemy-setup's plan, step 8).
- **edec**: `github.com/theodrosyimer/edec`, a pnpm monorepo whose `pnpm-workspace.yaml`
  declares a catalog, with no Renovate configuration today (no `renovate.json*` or
  `.renovaterc*` in its first three folder levels, 2026-12-09).
- **Then each of the owner's projects on GitHub**, as it is next worked on.

## Step 7 in detail

`@thyi/contract`'s setup script writes, into each project that uses it, a workflow that pushes
the regenerated contract references onto a Renovate branch with a GitHub App's commit
(`~/dev/projects/oss/contract/plan.md`). The preset's part: it lists that App's email in
`gitIgnoredAuthors` (owner, 2026-12-10). Otherwise "Renovate will treat any PR as modified if
another Git author has added to the branch … Renovate will not perform any further commits"
(docs.renovatebot.com/configuration-options, `gitIgnoredAuthors`), and the branch is no longer
rebased or updated.

## Open before it is written

1. **What the record holds, for `@thyi/contract` to render**: the script's command line and the
   preset's promises (each package rule's `description`). The tool `@thyi/contract`
   (`contract generate`, `contract check`; owner, 2026-12-09) is extracted from alchemy-setup's
   generator (`~/dev/projects/oss/contract/plan.md`); the owner publishes it when it is done
   (2026-12-10), and this repository uses it then.
2. **How this repository releases**: with `release-it-config`'s setup (owner, 2026-12-10;
   `~/dev/projects/personal/release-it-config`, `github.com/theodrosyimer/release-it-config`),
   whose step 2 is this repository's release noise. Until then its own `.release-it.json` and
   `release.yml` release.

## The owner's rulings

- The preset and the registry are two repositories, this one and `verdaccio-setup` (2026-12-09).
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
- The preset automerges the patch and minor updates of every pnpm catalog entry, runtime
  packages included; every project's `main` requires up-to-date branches, and the preset keeps
  Renovate's branches up to date (2026-12-09; the preset's decision log, D-8).
- The owner's tools (`@thyi/glossary`, `@thyi/note-copies`, `@thyi/contract`) are
  installed per project, as development dependencies Renovate keeps current, never globally
  on the Mac: each project pins the version that checked it, a new version is a pull request
  its checks test, and CI runs the same version as the hook (`pnpm exec <tool>`) (2026-12-09).
- The owner's tools are published to npm and to the owner's Verdaccio, most of them to both;
  the Verdaccio on a server (verdaccio-setup's step 3) is the one the Mend-hosted app and
  GitHub's runners reach, the Mac's reaching neither. Each tool joins the preset's list of own
  packages once published (2026-12-10).
- The repository is public and named `renovate-config` (2026-12-10).
- A project extends the preset at an exact `#vX.Y.Z`, always (D-9); this repository's own
  `renovate.jsonc` alone extends it with no tag (2026-12-10).
- The preset's own releases join the own-packages rule: at once, automerged (D-10, 2026-12-10).
- Node is the latest LTS, 26.15.0 (2026-12-10).
- The history is rebuilt without the owner's personal email before it is public; the `v0.1.0`
  release CI cut on the old history, its tags and the Dependabot branches go (2026-12-10).
- Release matters use `release-it-config`'s setup, extracted from the templates repository
  (2026-12-10).
- The setup script turns off Dependabot's security updates in every project it sets up, so they
  never duplicate Renovate's pull requests again (2026-12-10).
- The preset lists in `gitIgnoredAuthors` the App whose commits regenerate the contract
  references on Renovate's branches; the workflow is `@thyi/contract`'s (2026-12-10).
- The setup script is a published npm package's command: a project runs
  `pnpm dlx @thyi/renovate-config setup` once, as `@thyi/contract`'s `contract setup` (2026-12-10).
- The script is built now as `@thyi/contract` was: a `prd.json` blueprint, one test per scenario,
  no `verify` round and no TDD; its contract is recorded with `@thyi/contract` once that tool is
  published (2026-12-10).
