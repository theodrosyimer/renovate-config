# Consumer setup

Applies identically to monorepos, published libraries and standalone
apps — the preset handles the differences (peerDependencies stay
ranges via `:pinAllExceptPeerDependencies`; pnpm `workspace:` packages
are ignored by Renovate automatically; known-monorepo third-party
packages are grouped by `config:recommended`).

The setup command does parts 1 and 4, removes Dependabot's
`.github/dependabot.yml`, turns off Dependabot's security updates on
the project's GitHub repository and closes Dependabot's pull requests;
parts 2 and 3 need nothing (README, "The setup command"):

```bash
pnpm dlx @thyi/renovate-config setup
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
extends one exact release, never a floating major tag
(docs/decision-log.md D-9): Renovate's `renovate-config` manager
proposes each later release as a pull request that changes the tag,
and it updates a `github>` preset only when its tag is set.[^5]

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

The app is installed on every repository of the owner's account: it
opened its onboarding pull request, "Configure Renovate", in 90 of
them (`gh search prs --owner theodrosyimer --author app/renovate`,
2026-12-10), edec included. A new repository gets it without a step.
The onboarding pull request's suggested configuration is not used:
the setup command writes the project's configuration instead.

## 3. Merging — nothing to do

Renovate merges its own pull requests (`platformAutomerge: false`),
and only a branch whose every check run succeeded, was skipped or was
neutral: any failure is red and anything pending yellow, and a branch
with no check at all stays yellow, never merged (renovate 45.16.3,
`lib/modules/platform/github/index.ts`, `getBranchStatus`). The preset
rebases a branch that falls behind `main` before it merges it
(`rebaseWhen: behind-base-branch`; `lib/workers/repository/update/branch/reuse.ts`),
so it is tested against the current `main`. Required status checks and
up-to-date branches would guard only merges by people: the setup sets
neither (decision log D-14). A project's own branch protection stays.

Lint running on Renovate branches is the smoke test for the exact
failure mode of a config bump: a new rule breaking flat-config parsing
or flooding errors fails a check, and the pull request stays open for
review instead of merging.

## 4. pnpm layer — REQUIRED, not optional

Two reasons, one file (`pnpm-workspace.yaml`):

**a) Unblock own packages.** pnpm 11 and 12 enable `minimumReleaseAge:
1440` (1 day) **by default**.[^2][^4] Renovate opens the own-packages PR
instantly (the preset removes Renovate's cooldown for the packages it
lists), but
pnpm in CI would then refuse to resolve the minutes-old version — the
lockfile update fails and instant propagation silently dies at the
package-manager layer. Exclude the scope:

```yaml
# pnpm-workspace.yaml
minimumReleaseAge: 1440
minimumReleaseAgeExclude:
  - "@thyi/*"
```

On pnpm 12.3 and later, writing `minimumReleaseAge` out like this also
turns `minimumReleaseAgeStrict` on; the built-in default stays
non-strict.[^4]

**b) Cover transitives.** Renovate's cooldown checks direct
dependencies; lockfile resolution can introduce transitive versions
Renovate never age-checked. The pnpm setting applies to all
dependencies including transitive ones, closing that gap.[^3]

Keep the two layers aligned: Renovate's npm cooldown (3 days, from
`config:best-practices`) governs when PRs open; pnpm's (1 day,
default) governs what installs. Raising pnpm above Renovate's value
would make fresh third-party PRs fail their lockfile step.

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
