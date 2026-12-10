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

1. Step 6: each of the owner's other projects, as it is next worked on.
2. Step 8: the owner's Verdaccio, once its server exists.
3. Step 4: the command's contract recorded, once `@thyi/contract` is published.
4. Step 7: the preset ignores the commits `@thyi/contract`'s workflow pushes, once that tool is
   released.

## The steps

| #   | Step                                                                                           | Status                                                               |
| --- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 4   | **The setup command's contract**, recorded, and its contract reference generated               | waits on `@thyi/contract`                                            |
| 6   | **Every project uses it**                                                                      | 14 projects set up (2026-12-10); the others as worked on             |
| 7   | **The preset ignores `@thyi/contract`'s commits** on Renovate's branches (`gitIgnoredAuthors`) | waits on `@thyi/contract`'s release                                  |
| 8   | **The setup command on npm**, then on the owner's Verdaccio                                    | on npm, the workflow publishing (1.3.1); Verdaccio waits on a server |

## Step 4 in detail

`@thyi/contract` is on no registry (`pnpm view @thyi/contract`: 404, 2026-12-10). Once it is:
`contract setup` here, `src/index.ts`'s `getContractJsonSchemas` returning `COMMAND_LINE`,
`PRESET` and `PROJECT_LAYOUT` and the preset's promises (each package rule's `description`),
`pnpm contract:record`, the stability test, and `docs/contract-reference.md` generated, which
`README.md` then links in place of `command-line.ts`.

## Step 8 in detail

1.3.0 is on npm, published by hand by the owner, who set `release.yml` as its trusted publisher;
the workflow published 1.3.1 through it, with provenance (run 48476397681, 2026-12-10). How a new package gets there is release-it-config's
`docs/npm-first-publish-and-trusted-publisher.md`. What is left:

- **npm keeps `0.0.0-stage`**, its placeholder stub; removing it is `npm unpublish
@thyi/renovate-config@0.0.0-stage`, with the two-factor code.
- **The owner's Verdaccio** follows once its server exists (verdaccio-setup's step 3).

## Step 6 in detail

Every project extends the preset (owner, 2026-12-09), each set up by the command. Set up on
2026-12-10: alchemy-setup and edec (from the clone), then with `pnpm dlx @thyi/renovate-config@1.4.0
setup`, which the owner chose from the most recently worked on: release-it-config, contract,
verdaccio-setup, note-copies, claude-code, eslint-config, oxc-config, webcapt, claude-code-schemas
(`claude-code-frontmatter` on GitHub), ty and better-date, then templates. It closed 20 Dependabot
pull requests on the way (17 in claude-code). vps-ansible refuses (its own `renovate.json`; it is
to be archived, alchemy-setup's plan). Left: the owner's other projects, as each is next worked
on; Notes, glossary, .dotfiles and vps-ansible never (AGENTS.md).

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
