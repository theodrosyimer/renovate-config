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

1. Step 1: the split branch leaves the templates repository (the owner's command, below).
2. Step 5: the rebuilt history force-pushed, which releases `v1.0.0`, then public.
3. Step 4: the setup script.
4. Step 6: every project uses it; alchemy-setup right after the release.
5. Step 7: the contract references regenerated on Renovate's branches, once `@thyi/contract` is
   released.

## The steps

| #   | Step                                                                                        | Status                                                    |
| --- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | **The preset moves here** from `~/dev/templates/dev-config/renovate/`, its history kept     | moved (templates `405cad5`); the split branch still there |
| 4   | **The setup script**, the only entry, with its recorded contract and its contract reference | not started                                               |
| 5   | **Released**: public, the first `v1.0.0`, and Renovate able to read the preset              | private; the rebuilt history waits on the owner's push    |
| 6   | **Every project uses it**: alchemy-setup, edec, then each of the owner's projects           | waits on steps 4 and 5                                    |
| 7   | **The contract references regenerated on Renovate's branches**, by a workflow               | waits on step 4 and on `@thyi/contract`'s release         |

## Step 1 in detail

What is left: the branch `git subtree split` made in the templates repository, which this
repository merged. A hook refuses an agent's `git branch -D`, so the owner runs it:

```bash
git -C ~/dev/templates branch -D renovate-setup-split
```

## Step 5 in detail

The repository becomes public (owner, 2026-12-10): a public project cannot extend a private
preset ("If you have a preset in a private repo but reference ("extend") it from a public
repository then it will not work", docs.renovatebot.com/getting-started/private-packages), and
`eslint-config` and `oxc-config`, two of the owner's own packages, are public.

- **Before it is public, the history loses the owner's personal email** (owner, 2026-12-10).
  Four commits moved from the templates repository (`92c6bd4`, `ba912e8`, `c156ee5`, `6016e77`,
  the oldest of the split) carry it as their committer (`git log --all --format='%h %ce'`). The
  rebuilt history, every tree, message, author and date unchanged, carries the GitHub `noreply`
  address, and is force-pushed over `main` by the owner (a hook refuses an agent's `git push`).
- **The release CI cut on the old history goes** (owner, 2026-12-10): `v0.1.0`, its GitHub
  release, the floating `v0` and the four Dependabot branches all reached the old commits. The
  rebuilt history leaves out its release commit.
- **The force-push releases `v1.0.0`**: `release.yml` runs after `validate` on every push to
  `main`, and the `feat!` commit bumps a major. The `conventionalcommits` preset's `whatBump`
  (10.4.0) gives a breaking change level 0, a major, unless `preMajor` is set, which
  `.release-it.json` does not set.
- **Release noise**: a push of `chore` commits alone cuts a release with an unchanged preset,
  under exact pins one more pull request and CI run in every project (D-5, D-9). It is
  `release-it-config`'s step 2 (below).

## Step 6 in detail

Every project extends the preset (owner, 2026-12-09), each set up by the script:

- **alchemy-setup right after the first release** (alchemy-setup's plan, step 8).
- **edec**: `github.com/theodrosyimer/edec`, a pnpm monorepo whose `pnpm-workspace.yaml`
  declares a catalog, with no Renovate configuration today (no `renovate.json*` or
  `.renovaterc*` in its first three folder levels, 2026-12-09).
- **Then each of the owner's projects on GitHub**, as it is next worked on.

## Step 7 in detail

A project that uses `@thyi/contract` writes its contract references in its pre-commit hook, which
a Renovate branch never runs. An update of the tool that changes the pages it writes would then
fail `contract check` in CI, and the automerge would stop. Renovate cannot run the generator
itself: "Post-upgrade tasks are blocked by default … In Mend-hosted Renovate apps, commands remain
blocked by default, but depending on your plan, you have more control over this"
(docs.renovatebot.com/configuration-options, `postUpgradeTasks`), and only a paying Mend customer
sets `RENOVATE_ALLOWED_COMMANDS` (docs.renovatebot.com/mend-hosted/faq). So a workflow does it
(owner, 2026-12-10):

- **On a Renovate pull request**, it runs `pnpm exec contract generate`; when a page changed, it
  commits the pages and pushes them to the branch. `@thyi/contract` needs nothing more than
  `contract generate` writing the pages and exiting 0 (`~/dev/projects/oss/contract/plan.md`).
- **It pushes with a GitHub App's token, never `GITHUB_TOKEN`**: a push made with `GITHUB_TOKEN`
  starts no new workflow run, so the checks would never report on the new commit and the
  automerge would wait forever.
- **The preset lists the App's email in `gitIgnoredAuthors`**: otherwise "Renovate will treat any
  PR as modified if another Git author has added to the branch … Renovate will not perform any
  further commits" (docs.renovatebot.com/configuration-options, `gitIgnoredAuthors`), and the
  branch is no longer rebased or updated.
- **Open: which setup script writes the workflow into a project**, this repository's or
  `@thyi/contract`'s. Creating the GitHub App and giving a project its secrets is done by hand,
  written in `docs/consumer-setup.md`.
- **Not checked**: whether the App's commit passes a rule that requires signed commits on `main`.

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
- A workflow regenerates the contract references on Renovate's branches, since the Mend-hosted
  app runs no post-upgrade command (2026-12-10).
