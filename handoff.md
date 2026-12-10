# renovate-config — handoff

This file MUST contain only the facts the next session needs — what is uncommitted or running,
where things are, what waits on the owner, what is not proven, a measured fact a later step relies
on, what the environment needs — and it MUST NOT contain history, the goal, the steps, their
status or order, the design or the owner's rulings, which are `plan.md`'s and `AGENTS.md`'s.

## Where things are

- Nothing runs in the background. The owner's hook now lets an agent run `git push`; a push that
  holds a `feat`, `fix`, `perf` or `revert` commit cuts a release, whose release commit CI adds to
  `main` after it: fetch before the next commit.
- The GitHub repository is `theodrosyimer/renovate-config`, public; the clone is
  `~/dev/projects/personal/renovate-setup`. The latest release is `v1.4.0`, on npm as
  `@thyi/renovate-config`, published by the release workflow through its trusted publisher.
- Thirteen projects extend the preset (`plan.md`, step 6). Renovate's onboarding pull request
  ("Configure Renovate") was still open on 2026-12-10 in claude-code (#20), ty (#1),
  claude-code-frontmatter (#11), eslint-config (#11), webcapt (#2) and oxc-config (#1), pushed
  minutes before; it closed by itself in edec, better-date and alchemy-setup once Renovate ran.

## Waits on the owner

- **npm's `0.0.0-stage` stub**: removing it is
  `npm unpublish @thyi/renovate-config@0.0.0-stage`, with the two-factor code.
- **The design choices the owner has not ruled on**, made while building the command:
  - "extends the preset" is a Renovate configuration's text holding
    `github>theodrosyimer/renovate-config`, at any release, a comment included;
  - a project is a pnpm project when it holds `pnpm-lock.yaml` or `pnpm-workspace.yaml`, or its
    `packageManager` names pnpm; such a project without `pnpm-workspace.yaml` gets one, holding
    the two settings alone;
  - an existing `minimumReleaseAge` is kept, whatever its value;
  - a failing `gh` call throws, after the files are written; running the setup again repeats
    nothing it already did.

## Not proven

- **That every transitive vulnerability comes through a dependency Renovate updates**: measured
  in this repository only (all 61 alerts through `renovate`, `release-it`,
  `@release-it/conventional-changelog` or `oxfmt`), not in the other projects (claude-code
  reported 612, claude-code-frontmatter 124).

## Measured facts a later step relies on

- `pnpm dlx @thyi/renovate-config@<version> setup` works from npm; right after a first publish,
  npm served the version's metadata minutes before its tarball (404 in between).
- A `git commit -- <paths>` failed in release-it-config, whose pre-commit hook runs
  `pnpm install`, with `invalid object … for 'package.json'`; committing what is staged, without
  paths, went through.

## What the environment needs

- Node 26.15.0 (`.nvmrc`), pnpm 12.11.2 (`packageManager`); `pnpm run prepare` once in a clone
  installed before the hook existed, to enable `.githooks/pre-commit`.
- The command's `gh` calls, and `pnpm dlx`, run outside Claude Code's sandbox.
- npm's CLI reads the owner's sign-in from pnpm's file:
  `npm_config_userconfig=$HOME/Library/Preferences/pnpm/auth.ini`.
