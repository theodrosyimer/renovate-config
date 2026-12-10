# renovate-config — plan

This file MUST contain the work not done yet — the goal, the steps still open with their status,
the order of work and which item is next, their design, the owner's rulings about that work — and
it MUST NOT contain a step that is done, its design, what one run or session leaves for the next
(`handoff.md`'s), or a ruling the code follows (`AGENTS.md`'s).

## The goal

The one-time setup that configures Renovate in every one of the owner's projects, the same for
every project (owner, 2026-12-09): a shared Renovate preset every project extends, and one command
that sets a project up to extend it, leaving the owner nothing to do by hand (owner, 2026-12-10).
Most of the owner's projects are pnpm monorepos (owner, 2026-12-09), so the preset is written for
them first.

## Its contract

What a project can do with this repository is its contract, never how it works inside (owner,
2026-12-09), recorded and documented as claude-code's `rules/package-contract-and-its-reference.md`
says: recorded as data, every part described in the record itself, a test that refuses a change
nobody meant, and a contract reference (`docs/contract-reference.md`) generated from the record
alone. Its parts are `src/renovate/contracts/`: the command line, the preset, the project layout.

## Next

1. Step 8: the trusted publisher confirmed by the next release.
2. Step 9: nothing left by hand after the setup.
3. Step 6: each of the owner's other projects, as it is next worked on.
4. Step 4: the command's contract recorded, once `@thyi/contract` is published.
5. Step 7: the preset ignores the commits `@thyi/contract`'s workflow pushes, once that tool is
   released.

## The steps

| #   | Step                                                                                           | Status                                                              |
| --- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 4   | **The setup command's contract**, recorded, and its contract reference generated               | waits on `@thyi/contract`                                           |
| 6   | **Every project uses it**                                                                      | alchemy-setup and edec set up (2026-12-10); the others as worked on |
| 7   | **The preset ignores `@thyi/contract`'s commits** on Renovate's branches (`gitIgnoredAuthors`) | waits on `@thyi/contract`'s release                                 |
| 8   | **The setup command on npm**, then on the owner's Verdaccio                                    | 1.3.0 on npm; the trust to confirm                                  |
| 9   | **Nothing left by hand**: the setup's two printed steps go                                     | not started                                                         |

## Step 4 in detail

`@thyi/contract` is on no registry (`pnpm view @thyi/contract`: 404, 2026-12-10). Once it is:
`contract setup` here, `src/index.ts`'s `getContractJsonSchemas` returning `COMMAND_LINE`,
`PRESET` and `PROJECT_LAYOUT` and the preset's promises (each package rule's `description`),
`pnpm contract:record`, the stability test, and `docs/contract-reference.md` generated, which
`README.md` then links in place of `command-line.ts`.

## Step 8 in detail

1.3.0 is on npm, published by hand by the owner, and the owner set `release.yml` as its trusted
publisher (2026-12-10). How a new package gets there is release-it-config's
`docs/npm-first-publish-and-trusted-publisher.md`. What is left:

- **npm keeps `0.0.0-stage`**, its placeholder stub; removing it is `npm unpublish
@thyi/renovate-config@0.0.0-stage`, with the two-factor code.
- **The owner's Verdaccio** follows once its server exists (verdaccio-setup's step 3).

## Step 9 in detail

The setup prints two steps by hand (`COMMAND_LINE.byHand`); the owner wants none (2026-12-10).
The Mend app's step is gone: the app is installed on every repository (consumer setup, part 2).
What is measured for the two left:

- **Required status checks are not what gates Renovate's merges**: with `platformAutomerge: false`
  Renovate merges itself, and only a branch whose every check run succeeded, was skipped or was
  neutral (renovate 45.16.3, `lib/modules/platform/github/index.ts`, `getBranchStatus`: any
  failure is red, anything pending yellow). A branch with no check at all stays yellow and is
  never merged. The step guards only merges by people.
- **Up-to-date branches** (D-8) are a branch protection setting, `required_status_checks.strict`,
  which GitHub applies only with at least one required check, so it needs the names of the
  project's CI jobs; the command could set it with
  `gh api -X PUT repos/<owner>/<repo>/branches/<default>/protection` (the token has the `repo`
  scope). How it finds the job names is open. edec's `main` has no protection
  (`Branch not protected`, 2026-12-10); alchemy-setup's requires `check`, up to date.

## Step 6 in detail

Every project extends the preset (owner, 2026-12-09), each set up by the command. Done on
2026-12-10: alchemy-setup (`9b5b6f0`, its own rules kept) and edec (`69568e80`, its Dependabot
file and five Dependabot pull requests gone). Then each of the owner's projects on GitHub, as it
is next worked on.

## Step 7 in detail

`@thyi/contract`'s setup script writes, into each project that uses it, a workflow that pushes
the regenerated contract references onto a Renovate branch with a GitHub App's commit
(`~/dev/projects/oss/contract/plan.md`). The preset's part: it lists that App's email in
`gitIgnoredAuthors` (owner, 2026-12-10). Otherwise "Renovate will treat any PR as modified if
another Git author has added to the branch … Renovate will not perform any further commits"
(docs.renovatebot.com/configuration-options, `gitIgnoredAuthors`), and the branch is no longer
rebased or updated.

## Open before it is written

1. **What the record holds, for `@thyi/contract` to render**: the command line and the preset's
   promises (each package rule's `description`).
2. **Vulnerabilities of transitive dependencies**: with Dependabot's security updates off,
   nothing opens a pull request for one. Renovate 45 removed its only option for them,
   `transitiveRemediation` (`removedProperties`, `lib/config/migrations/migrations-service.ts`,
   45.16.3), and its vulnerability alerts update a dependency the project declares. Here all 61
   open alerts are transitive development dependencies (`tar` 19, `undici` 23, `cross-spawn` 3
   among them; `gh api …/dependabot/alerts`, 2026-12-10), and the Dependency Dashboard lists no
   fix for them. What reaches them is the weekly lock file maintenance, within the ranges their
   parents allow, or an `overrides` entry by hand. Before Renovate alone, Dependabot opened them
   (#2 to #5 here).
