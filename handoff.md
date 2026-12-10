# renovate-config — handoff

This file MUST contain only the facts the next session needs — what is uncommitted or running,
where things are, what waits on the owner, what is not proven, a measured fact a later step relies
on, what the environment needs — and it MUST NOT contain history, the goal, the steps, their
status or order, the design or the owner's rulings, which are `plan.md`'s.

## Where things are

- Nothing runs in the background. Commits wait for the owner's push: a hook refuses an agent's
  `git push`, `git tag -d`, `git branch -D` and `git update-ref`.
- The GitHub repository is `theodrosyimer/renovate-config`, public; the clone is
  `~/dev/projects/personal/renovate-setup`. Its latest release is `v1.0.1`.
- The setup command's blueprint is `src/renovate/prd.json`, its one slice `done`; `AGENTS.md`
  says how the code is laid out and run.
- `release-it-config` (`~/dev/projects/personal/release-it-config`, private) is worked in another
  session; this repository's release matters wait on it.

## Waits on the owner

- **The design choices the owner has not ruled on**, made while building the command:
  - a Renovate configuration that does not extend the preset is refused, writing nothing;
    "extends the preset" is its text holding `github>theodrosyimer/renovate-config`, at any
    release, a comment included;
  - a project is a pnpm project when it holds `pnpm-lock.yaml` or `pnpm-workspace.yaml`, or its
    `packageManager` names pnpm; any other project gets no pnpm settings;
  - an existing `minimumReleaseAge` is kept, whatever its value;
  - the written `renovate.jsonc` has a trailing comma, as `docs/consumer-setup.md`'s example;
  - a failing `gh` call throws, with no message of the command's own, after the files are
    written; running the setup again repeats nothing it already did;
  - `engines.node` is `>=24.14.1`, as `@thyi/contract`'s, for the published command; `.nvmrc`
    stays 26.15.0.
- **alchemy-setup's `renovate.json`**: the command refuses it until the owner rules what it keeps
  (alchemy-setup's plan, step 8).

## Not proven

- **The `gh` calls have never run from the command**. Each matches a call run by hand on
  2026-12-10: the security updates turned off here with `gh api -X DELETE`, pull requests 7 and 8
  closed here with `gh pr close`, and the author filter's form, which on the templates repository
  listed its one Renovate pull request (`gh pr list --author app/renovate`: `1`). No open
  Dependabot pull request was there to list.
- **The published form** was built and run once from `dist/` in a scratch pnpm project
  (`node dist/cli.js setup`, exit 0, both files written); never installed from a registry.

## Measured facts a later step relies on

- release-it reads the current version from `package.json` once its npm plugin is on
  (`pnpm release:dry`, 2026-12-10: "currently at 1.0.1"), which is why `package.json` holds the
  latest tag (decision log, D-11).

## What the environment needs

- Node 26.15.0 (`.nvmrc`), pnpm 12.11.2 (`packageManager`); `pnpm run prepare` once in a clone
  installed before the hook existed, to enable `.githooks/pre-commit`.
