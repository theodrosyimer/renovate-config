# renovate-config — handoff

This file MUST contain only the facts the next session needs — what is uncommitted or running,
where things are, what waits on the owner, what is not proven, a measured fact a later step relies
on, what the environment needs — and it MUST NOT contain history, the goal, the steps, their
status or order, the design or the owner's rulings, which are `plan.md`'s and `AGENTS.md`'s.

## Where things are

- Nothing runs in the background. Commits wait for the owner's push, here and in alchemy-setup,
  edec and release-it-config: a hook refuses an agent's `git push`, `git tag -d`,
  `git branch -D` and `git update-ref`.
- The GitHub repository is `theodrosyimer/renovate-config`, public; the clone is
  `~/dev/projects/personal/renovate-setup`. Its latest release is `v1.1.0`; the next push cuts
  `v1.2.0`, the first whose workflow publishes to npm.
- The setup command's blueprint is `src/renovate/prd.json`, its one slice `done`; `AGENTS.md`
  says how the code is laid out and run.
- `release-it-config` (`~/dev/projects/personal/release-it-config`, private) is worked in another
  session too; its plan now carries the fixes this repository found (its commit `2f5c11a`).

## Waits on the owner

- **The owner's npm sign-in** (`plan.md`, step 8): the session then publishes the first version
  and adds the trusted publisher; until both, the release workflow's publish step fails after
  the release is tagged.
- **edec's Renovate onboarding pull request #159** ("Configure Renovate") is still open; whether
  Renovate closes it once `renovate.jsonc` reaches edec's `main` is not measured.
- **The design choices the owner has not ruled on**, made while building the command:
  - "extends the preset" is a Renovate configuration's text holding
    `github>theodrosyimer/renovate-config`, at any release, a comment included;
  - a project is a pnpm project when it holds `pnpm-lock.yaml` or `pnpm-workspace.yaml`, or its
    `packageManager` names pnpm; any other project gets no pnpm settings;
  - an existing `minimumReleaseAge` is kept, whatever its value;
  - a failing `gh` call throws, after the files are written; running the setup again repeats
    nothing it already did.

## Not proven

- **The publish step** has never run: the template it is taken from publishes oxc-config and
  eslint-config with pnpm 11; this repository runs pnpm 12.11.2.
- **The published form** was built and run once from `dist/` in a scratch pnpm project, and
  packed (`pnpm pack`: `dist/`, `package.json`, `README.md`); never installed from a registry.

## Measured facts a later step relies on

- The `gh` calls ran from the command on alchemy-setup and edec (2026-12-10): security updates
  turned off on both (read back on alchemy-setup: `enabled: false`), five Dependabot pull requests
  closed on edec.
- The command writes `"@thyi/*"` with double quotes (the `yaml` package's default); edec's
  pre-commit formatter rewrote it with single quotes, so a project's own formatter may change the
  line once.
- release-it reads the current version from `package.json` once its npm plugin is on, and the
  `v1.1.0` release bumped it (`5d961a7`): decision log, D-11.

## What the environment needs

- Node 26.15.0 (`.nvmrc`), pnpm 12.11.2 (`packageManager`); `pnpm run prepare` once in a clone
  installed before the hook existed, to enable `.githooks/pre-commit`.
- A `gh` call made by the command needs to run outside Claude Code's sandbox, as every `gh` call.
