# Consumer setup

Applies identically to monorepos, published libraries and standalone
apps — the preset handles the differences (peerDependencies stay
ranges via `:pinAllExceptPeerDependencies`; pnpm `workspace:` packages
are ignored by Renovate automatically; known-monorepo third-party
packages are grouped by `config:recommended`).

The setup command does parts 1 and 4 and removes Dependabot; part 2
needs nothing, and part 3 needs a CI workflow, which another setup
writes. Everything this one does, prints and refuses:
[contract-reference.md](contract-reference.md).

```bash
pnpm dlx @thyi/renovate-config project setup
```

## 1. Renovate config (the only required file)

```jsonc
// renovate.jsonc — repo root
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>theodrosyimer/renovate-config#v1.0.0"],
}
```

`v1.0.0` stands for the latest release
(github.com/theodrosyimer/renovate-config/releases). A project always
extends one exact release, never a floating major tag: Renovate's `renovate-config` manager
proposes each later release as a pull request that changes the tag,
and it updates a `github>` preset only when its tag is set.[^5] In a
project already set up, the setup command raises the tag to its own
release and leaves the rest of the file as it is.

Use `renovate.jsonc`, not `.json`: config-migration PRs preserve
comments in jsonc files (json5 comments get stripped).[^1]

Repo-specific overrides go after the extends — later entries win:

```jsonc
{
  "extends": ["github>theodrosyimer/renovate-config#v1.0.0"],
  "packageRules": [
    // repo-specific rules here, applied after the preset's
  ],
}
```

If a preset release ever misbehaves, setting the tag back to an
earlier release is the bisection tool.

## 2. The Mend Renovate App — nothing to do

The app is installed on every repository of my account, and
runs only in a repository with a Renovate configuration file:
`org-inherited-config.json` in this repository sets
`onboarding: false` for the whole account, so a repository with none
is skipped and gets no onboarding pull request ("Where Renovate runs"
in README.md). A new repository gets the app without a step, and
Renovate runs in it from the first job after the setup command's
configuration reaches its default branch.

## 3. Merging — the project's CI workflow gates it

Renovate merges an update once the CI of its pull request passed, so
the project needs a CI workflow. release-it-config's setup writes mine
when the project has none; it runs the scripts the first two setups add:

```bash
pnpm dlx @thyi/oxc-config project setup
pnpm dlx @thyi/test-config project setup
pnpm dlx @thyi/release-it-config project setup
```

| The checks of a project's pull requests | What Renovate does with an update it may merge |
| --------------------------------------- | ---------------------------------------------- |
| a CI workflow                           | merges it once the CI passed                   |
| none                                    | opens it and never merges it                   |
| another app's checks alone, as Socket's | merges it untested                             |

Renovate merges its own pull requests (`platformAutomerge: false`),
and only a branch whose every check run succeeded, was skipped or was
neutral: any failure is red and anything pending yellow, and a branch
with no check at all stays yellow, never merged (renovate 45.16.3,
`lib/modules/platform/github/index.ts`, `getBranchStatus`). The preset
rebases a branch that falls behind `main` before it merges it
(`rebaseWhen: behind-base-branch`; `lib/workers/repository/update/branch/reuse.ts`),
so it is tested against the current `main`. Required status checks and
up-to-date branches would guard only merges by people: the setup sets
neither. A project's own branch protection stays.

Lint running on Renovate branches is the smoke test for the exact
failure mode of a config bump: a new rule breaking flat-config parsing
or flooding errors fails a check, and the pull request stays open for
review instead of merging.

## 4. pnpm layer — REQUIRED, not optional

The setup writes the same release age settings in every pnpm project,
the ones I use everywhere (2026-12-11; the templates
repository's `dev-config/pnpm/pnpm-workspace.yaml`), replacing another
`minimumReleaseAge` and adding to the packages a project already
excludes:

```yaml
# pnpm-workspace.yaml
minimumReleaseAge: 4320
minimumReleaseAgeExclude:
  - '@thyi/*'
  - '@types/node'
  - typescript
minimumReleaseAgeExcludePrune: true
```

**a) Three days, as Renovate.** `4320` minutes is the cooldown Renovate's
`config:best-practices` gives npm packages
(`security:minimumReleaseAgeNpm`), so a pull request Renovate opens
installs. pnpm's own default is one day.[^2][^4] On pnpm 12.3 and
later, writing `minimumReleaseAge` out also turns
`minimumReleaseAgeStrict` on.[^4]

**b) My packages at once.** The preset removes Renovate's
cooldown for my own packages, and pnpm would then refuse the
minutes-old version: `@thyi/*` is excluded. So is the setup command
itself: in a project whose `pnpm-workspace.yaml` held a release age
without that exception, `pnpm dlx @thyi/renovate-config` refused a
release younger than it (`ERR_PNPM_NO_MATURE_MATCHING_VERSION`).
`@types/node` and `typescript` are excluded as in my template.

**c) Cover transitives.** Renovate's cooldown checks direct
dependencies; lockfile resolution can introduce transitive versions
Renovate never age-checked. The pnpm setting applies to all
dependencies including transitive ones, closing that gap.[^3]

**d) Raised only when the lockfile allows it.** pnpm 12 checks every
entry of `pnpm-lock.yaml` against the age, not only a new resolution,
so raising it while an entry is younger breaks every install and hook
until that entry is old enough. The setup reads the lockfile's entries
and their publication times first; while one outside the exclusions is
younger than three days, it keeps the current age, aligns the
exclusions, and prints the young entries and the time from which a run
of the setup raises the age.

**e) A security fix installs at once, and its exclusion goes with it.**
A fix younger than three days installs only once its exact version is
excluded. The preset makes Renovate add that `package@version` entry
to `minimumReleaseAgeExclude` in its fix for a direct dependency
(`toolSettings.pnpmMinimumReleaseAgeExcludeSecurityUpdates`), and
`pnpm audit --fix` adds it for a transitive one.
`minimumReleaseAgeExcludePrune: true` then makes `pnpm add`, `update`
and `remove` drop each entry the lockfile no longer resolves, keeping
the name patterns (pnpm 12.0.0-rc.4 and later). `pnpm install` does
not prune, so Renovate's lock file maintenance does not either
(`release-age-settings.decisions.json`).

## 5. Verify (first run)

- Dependency Dashboard issue appears — this is also where "why is
  nothing happening" gets answered: hit concurrency limits show as
  queued items, and majors wait there for approval.
- Publish a patch of a package the preset lists → a grouped PR appears on
  the next run (or trigger immediately via the Dashboard's
  "Check now" checkbox) → CI green → automerged.

## Optional

- Add the validator to consumer CI (hand edits happen in consumer
  configs): `npx --yes --package renovate -- renovate-config-validator
  --strict renovate.jsonc`
- Nested-monorepo caveat: Renovate updates every `package.json` that
  references a dependency within one PR per dependency — no
  per-package PRs to fear.

[^1]: https://www.augmentedmind.de/2026/08/12/renovate-bot-cheat-sheet/

[^2]: https://pnpm.io/blog/releases/11.0

[^3]: https://docs.renovatebot.com/key-concepts/minimum-release-age/

[^4]: https://github.com/pnpm/pnpm/releases/tag/v12.3.0

[^5]: https://docs.renovatebot.com/modules/manager/renovate-config/
