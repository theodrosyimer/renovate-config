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
  writes (the project's `renovate.jsonc`, extending the preset at an exact version, and the
  `pnpm-workspace.yaml` keys `docs/consumer-setup.md` requires), its exit codes. It installs
  nothing: Renovate reads the preset from GitHub.
- **Follow the preset at an exact version, always**: `github>theodrosyimer/renovate-setup#vX.Y.Z`,
  never a floating `#v1` (owner, 2026-12-10). Renovate itself proposes each new release as a
  pull request that changes that tag: its `renovate-config` manager reads the `extends` of
  every Renovate configuration file and updates a `github>` preset whose tag is set, through
  the `github-tags` datasource (renovate 44.39.2,
  `lib/modules/manager/renovate-config/extract.ts`; docs.renovatebot.com/modules/manager/renovate-config,
  "The preset versions are only updated if the version is already pinned"). A `local>` preset is
  never updated (`skipReason: "unsupported-datasource"`, same file), so the script writes
  `github>`.
- **Then receive the updates the preset promises**: which are grouped, which wait and how long,
  which merge by themselves, and which of the owner's packages arrive the day they are published
  (the list of `matchPackageNames`).

What a project does by hand is not the contract, but it is written down: installing the Mend
app and marking the required status checks (`docs/consumer-setup.md`, parts 2 and 3). This
repository's `AGENTS.md` routes to that page, and the script prints those steps when it ends.

## Next

1. Step 1: the folder leaves the templates repository (the owner's commands, below).
2. Step 7: exact versions only.
3. Step 4: the setup script.
4. Step 5: the first release.
5. Step 6: every project uses it; alchemy-setup right after the release.

## The steps

| #   | Step                                                                                                   | Status                                              |
| --- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| 1   | **The preset moves here** from `~/dev/templates/dev-config/renovate/`, its history kept                | here, renamed; the templates folder still to remove |
| 7   | **Exact versions only**: the floating major tag leaves the release, the documents and the decision log | not started                                         |
| 4   | **The setup script**, the only entry, with its recorded contract and its contract reference            | not started                                         |
| 5   | **Released**: the first `v1.0.0`, and Renovate able to read the preset                                 | waits on the owner's ruling on visibility           |
| 6   | **Every project uses it**: alchemy-setup, edec, then each of the owner's projects                      | waits on steps 4 and 5                              |

## Step 1 in detail

What is left: the preset's folder leaves the templates repository, with a pointer to this one.
An agent's `git rm` and `rm -rf` of the folder were refused (2026-12-10), so the owner runs it,
from `~/dev/templates`, staging nothing else (that tree holds unrelated changes under
`dev-config/prettier/` and `dev-config/ts/`):

```bash
git rm -r -q dev-config/renovate
rm -rf dev-config/renovate
mkdir dev-config/renovate
printf '# Moved\n\nThe Renovate preset lives in github.com/theodrosyimer/renovate-setup.\n' > dev-config/renovate/README.md
git add dev-config/renovate/README.md
git commit -m 'chore(renovate): the preset moves to renovate-setup' -- dev-config/renovate
git branch -D renovate-setup-split
```

The last line deletes the branch `git subtree split` made there, which this repository merged.

## Step 7 in detail

Consumers pin an exact `#vX.Y.Z` (owner, 2026-12-10), so nothing reads a floating `v1`:

- **`.release-it.json`**: the `after:release` hook that moves `vN` with `git tag --force` and
  `git push --force` goes.
- **`README.md`**: "Versioning" keeps only the immutable `vX.Y.Z`; "Why `--force` is safe here",
  "Clones of this repo" and the checklist lines on the floating tag go; every example extends
  `#vX.Y.Z`.
- **`docs/consumer-setup.md`**: the examples extend an exact version, and "Temporarily pinning a
  consumer to an immutable ref" becomes how every project follows the preset.
- **`docs/decision-log.md`**: a new entry supersedes D-2 (entries are superseded, never amended).
- **`default.json`'s and `package.json`'s descriptions**: no `#v1`.
- **This repository's own `renovate.jsonc`** extends `#v1` today, a tag that does not exist yet.
  Pinned to its own `#vX.Y.Z`, each release opens a Renovate pull request here, and merging it
  is a `chore` push to `main`, which cuts another release (D-5): one release per merge, without
  end. Which way out is open (below).

## Step 5 in detail

`github.com/theodrosyimer/renovate-setup` is private, created by `ginit` (2026-12-09).
Verified 2026-12-10:

- **A private repository extending it works once the Mend app is installed on this
  repository**: "Make sure you install Renovate into the preset repository so that it has
  credentials to access it from other private repos" (docs.renovatebot.com/getting-started/private-packages,
  "Private Config Presets"). On github.com, `github>` and `local>` read the preset through the
  same request, GitHub's contents API with the run's token (renovate 44.39.2,
  `lib/config/presets/local/index.ts` resolves the `github` platform to
  `lib/config/presets/github/index.ts`).
- **A public repository extending it does not work**: "If you have a preset in a private repo
  but reference ("extend") it from a public repository then it will not work. This is because
  public repositories are provided with a token scoped to only that particular repository" (same
  page, "Private presets with public repositories"). The page's advice: "If your preset does not
  have secrets then you should make it public".
- **The owner's public repositories** (`gh repo list theodrosyimer`, 2026-12-10) include
  `eslint-config` and `oxc-config`, the two packages the preset lists as its own.

So the repository's visibility is the owner's to rule (below) before the first release.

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
2. **This repository's visibility** (step 5): public, which every project can extend, the
   owner's public ones included, and which Renovate's docs advise for a preset with no secrets;
   or private, which only the owner's private projects can extend, the Mend app installed here.
   Public also publishes `plan.md` and the decision log.
3. **How a new release of the preset reaches a project**: its pull request has the package name
   `theodrosyimer/renovate-setup` and no dependency type, so today it matches none of the
   preset's automerge rules: it waits for the weekly schedule and the owner's merge, and a major
   waits for the dependency dashboard's approval. It could join the own-packages rule's
   `matchPackageNames`, arriving at once and merging by itself once checks pass.
4. **How this repository follows its own preset** (step 7): pinned to its own `#vX.Y.Z` with its
   bumps cutting no release (the release job skipping a push that changes only
   `renovate.jsonc`), or extending its own default branch with no tag
   (`github>theodrosyimer/renovate-setup`), which Renovate never bumps
   (`skipReason: "unspecified-version"`, renovate 44.39.2) — the one exception to exact versions.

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
- The preset automerges the patch and minor updates of every pnpm catalog entry, runtime
  packages included; every project's `main` requires up-to-date branches, and the preset keeps
  Renovate's branches up to date (2026-12-09; the preset's decision log, D-8).
- The owner's tools (`@thyi/glossary`, `@thyi/note-copies`, `@thyi/contract`) are
  installed per project, as development dependencies Renovate keeps current, never globally
  on the Mac: each project pins the version that checked it, a new version is a pull request
  its checks test, and CI runs the same version as the hook (`pnpm exec <tool>`) (2026-12-09).
- A project extends the preset at an exact `#vX.Y.Z`, always; Renovate proposes each new one
  (2026-12-10).
- The owner's tools are published to npm and to the owner's Verdaccio, most of them to both;
  the Verdaccio on a server (verdaccio-setup's step 3) is the one the Mend-hosted app and
  GitHub's runners reach, the Mac's reaching neither. Each tool joins the preset's list of own
  packages once published (2026-12-10).
