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

1. Step 8: the first version on npm and its trusted publisher, after the owner signs in to npm.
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
| 8   | **The setup command on npm**, then on the owner's Verdaccio                                    | the workflow publishes (D-12); waits on the owner's npm sign-in     |
| 9   | **Nothing left by hand**: the setup's two printed steps go                                     | not started                                                         |

## Step 4 in detail

`@thyi/contract` is on no registry (`pnpm view @thyi/contract`: 404, 2026-12-10). Once it is:
`contract setup` here, `src/index.ts`'s `getContractJsonSchemas` returning `COMMAND_LINE`,
`PRESET` and `PROJECT_LAYOUT` and the preset's promises (each package rule's `description`),
`pnpm contract:record`, the stability test, and `docs/contract-reference.md` generated, which
`README.md` then links in place of `command-line.ts`.

## Step 8 in detail

The release workflow publishes each release through OIDC trusted publishing (decision log D-12),
which npm refuses for a package it does not hold yet (npm/cli#8544). What needs the owner is npm's
sign-in alone, which an agent cannot do (this Mac is signed out: `pnpm whoami`, 401,
2026-12-10): `! npx --yes npm@latest login` in the session. Then the session, in this repository at
the release commit the next push cuts:

1. publishes the first version: `pnpm build`, then `pnpm publish --access public` (an account
   with two-factor authentication on writes asks for its code: the owner runs that one line with
   `!`);
2. adds the workflow as the package's trusted publisher from the command line, which npm's CLI
   now does (`npm trust`, "the command-line equivalent of managing trusted publisher
   configurations on the npm website", npm/cli `docs/lib/content/commands/npm-trust.md`):
   `npx --yes npm@latest trust github @thyi/renovate-config --file release.yml --repository
theodrosyimer/renovate-config --allow-publish` (the flags of npm 12.2.3's `npm trust github --help`,
   2026-12-10). This Mac's npm is 10.9.0, which has no `trust` (`npm help trust` lists none), hence
   `npm@latest`.

Until then the workflow's publish step fails after the release is tagged. The owner's Verdaccio
follows once its server exists (verdaccio-setup's step 3).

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
2. **Release noise** is `release-it-config`'s step 1: this repository's release matters use its
   setup (`~/dev/projects/personal/release-it-config`).
