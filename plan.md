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

1. Step 1: the folder leaves the templates repository (the owner's commands, below).
2. Step 5's first part: the history without the owner's personal email, then public.
3. Step 4: the setup script.
4. Step 5: the first release.
5. Step 6: every project uses it; alchemy-setup right after the release.

## The steps

| #   | Step                                                                                        | Status                                                       |
| --- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1   | **The preset moves here** from `~/dev/templates/dev-config/renovate/`, its history kept     | here; the templates folder still to remove                   |
| 4   | **The setup script**, the only entry, with its recorded contract and its contract reference | not started                                                  |
| 5   | **Released**: public, the first `v1.0.0`, and Renovate able to read the preset              | private; waits on the history rewrite and the owner's switch |
| 6   | **Every project uses it**: alchemy-setup, edec, then each of the owner's projects           | waits on steps 4 and 5                                       |

## Step 1 in detail

What is left: the preset's folder leaves the templates repository, with a pointer to this one.
An agent's `git rm` and `rm -rf` of the folder were refused (2026-12-10), so the owner runs it,
from `~/dev/templates`, staging nothing else (that tree holds unrelated changes under
`dev-config/prettier/` and `dev-config/ts/`):

```bash
git rm -r -q dev-config/renovate
rm -rf dev-config/renovate
mkdir dev-config/renovate
printf '# Moved\n\nThe Renovate preset lives in github.com/theodrosyimer/renovate-config.\n' > dev-config/renovate/README.md
git add dev-config/renovate/README.md
git commit -m 'chore(renovate): the preset moves to its own repository, renovate-config' -- dev-config/renovate
git branch -D renovate-setup-split
```

The last line deletes the branch `git subtree split` made there, which this repository merged.

## Step 5 in detail

The repository becomes public (owner, 2026-12-10): a public project cannot extend a private
preset ("If you have a preset in a private repo but reference ("extend") it from a public
repository then it will not work", docs.renovatebot.com/getting-started/private-packages), and
`eslint-config` and `oxc-config`, two of the owner's own packages, are public.

- **Before it is public, the history loses the owner's personal email.** Four commits moved from
  the templates repository (`92c6bd4`, `ba912e8`, `c156ee5`, `6016e77`, the oldest of the split)
  carry it as their committer (`git log --all --format='%h %ce'`); every later commit carries
  the GitHub `noreply` address. Rewriting them changes every commit after them, so `main` is
  force-pushed.
- **The first release must be `v1.0.0`**: release-it starts from `package.json`'s `0.0.0`, and
  the bump comes from the conventional commits since then, which hold a `feat!`; check the
  computed version with `pnpm release:dry` before the first push that releases.
- **Release noise** (open, below) is settled before projects extend it.

## Step 6 in detail

Every project extends the preset (owner, 2026-12-09), each set up by the script:

- **alchemy-setup right after the first release** (alchemy-setup's plan, step 8).
- **edec**: `github.com/theodrosyimer/edec`, a pnpm monorepo whose `pnpm-workspace.yaml`
  declares a catalog, with no Renovate configuration today (no `renovate.json*` or
  `.renovaterc*` in its first three folder levels, 2026-12-09).
- **Then each of the owner's projects on GitHub**, as it is next worked on.

## Open before it is written

1. **What the record holds, for `@thyi/contract` to render**: the script's command line and the
   preset's promises (each package rule's `description`). The tool `@thyi/contract`
   (`contract generate`, `contract check`; owner, 2026-12-09) is extracted from alchemy-setup's
   generator (`~/dev/projects/oss/contract/plan.md`); the owner publishes it when it is done
   (2026-12-10), and this repository uses it then.
2. **Release noise**: a push to `main` with only `chore` commits (a Renovate update of this
   repository's own tools) cuts a release whose preset is unchanged (D-5), and under exact pins
   each such release is one more pull request and CI run in every project (D-9). D-5 names the
   way out: the release job runs only when a commit since the last tag touched `default.json`.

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
