# Decision log

Immutable entries, Fowler-style: superseded, never amended. Each
records the decision, the rejected alternative, and the condition
that would reopen it.

## D-1 — Renovate over a custom update tool

**Decision.** Dependency propagation for own packages
(`@thyi/eslint-config`, `@thyi/oxc-config`) runs through Renovate
(Mend-hosted app) with this shared preset — not through the
originally planned local web tool (path registry + deterministic
walk + per-project/batch update buttons served by a localhost
command runner).

**Why.** Renovate already provides the diffing, grouping,
scheduling, automerge gating, dashboard, and security cooldowns the
custom tool would have had to rebuild, for zero code. The custom
tool's only unmatched niche — updating _uncommitted, local-only_
consumers — did not justify building and maintaining an RCE-sensitive
localhost service.

**Reopens when.** A recurring need to update consumers that are not
pushed to GitHub. Escape hatch until then: a shell loop
(`for dir in …; pnpm up "@thyi/*"`), not a product.

## D-2 — Floating major tag + `--force`, not a branch — **superseded by D-9**

**Decision.** Consumers pin `#v1`, a floating tag moved by the
release hook with `git tag --force` + `git push --force` onto each
release — the GitHub Actions convention (actions/toolkit
`action-versioning.md`).

**Rejected alternative.** A `v1` _branch_, updated by fast-forward
push with no force anywhere (history is linear, so every move is a
fast-forward; git fetch updates branches unconditionally, so clones
never go stale).

**Why tags won.** Symmetry with the ecosystem-standard convention;
the force is provably harmless in this topology (tags are pointers —
old targets stay reachable via immutable `vX.Y.Z` tags; single
writer — the race force-push guards against cannot occur; Renovate
resolves refs via the GitHub API, so consumer staleness is
impossible). The branch's one advantage (no stale local `v1` in
clones) is neutralized by a per-clone scoped refspec — see README
"Clones of this repo".

**Deliberately not used.** `--force-with-lease`: its bare form
leases against remote-tracking refs, which do not exist for tags —
it would be safety theater. Plain `--force` on a single-writer tag
is the honest tool.

**Reopens when.** A second release writer appears (team, bot other
than the release hook), or the scoped-refspec workaround becomes a
recurring annoyance across many clones.

**Superseded.** Consumers pin an exact release instead (owner,
2026-12-10), so nothing reads a floating tag: D-9 removes it.

## D-3 — release-it 21 here, despite 19 elsewhere — **superseded by D-15**

**Decision.** This repo pins `release-it 21.0.2` +
`@release-it/conventional-changelog 12.0.0` (registry-verified:
engines `^22.21.0 || >=24.0.0`, plugin peers `^21`), while existing
npm-package repos remain on 19.

**Why.** New repo, current major, no npm-publish surface here (the
`npm` plugin is disabled), so none of the 19→21 npm-related changes
apply. Both pins downgrade cleanly if fleet-wide uniformity on 19 is
ever preferred (plugin peers back to `^19`).

**Reopens when.** The other repos migrate off 19 (converge then), or
a 21.x behavior difference surfaces in the git/github/hooks path.

## D-4 — Releases run in CI, trigger is manual — **superseded by D-5**

**Decision.** release-it executes only in
`.github/workflows/release.yml` (`workflow_dispatch`), matching the
CD-pipeline release flow of the other repos. Local usage is
dry-run only. No npm/OIDC surface here — this repo publishes
nothing, so `contents: write` is the entire permission set.

**Rejected alternative.** Auto-release on every push to `main`
(trunk-based-CD-coherent). Rejected for now because
conventional-changelog would still cut a patch release from
chore-only histories, and a config-preset release propagates to all
consumers — a deliberate act fits better than an ambient one.

**Superseded.** D-4 was written against an assumed local/manual
release habit. The actual package-repo pipeline (shared afterward)
releases via `workflow_run` chained off green CI — D-5 aligns with
it. The chore-noise concern D-4 raised is carried into D-5 as an
accepted trade-off, not silently dropped.

## D-5 — Releases chain off green CI (`workflow_run`), supersedes D-4

**Decision.** `release.yml` triggers on
`workflow_run: ["validate"] / completed / main` with a
`conclusion == 'success'` guard — the same shape as the package
repos' "Release and Publish" workflow, minus every npm/OIDC step
(nothing publishes here). `persist-credentials: true` on checkout is
required (v6+ stopped persisting the token; release-it pushes need
it) and carries the same periodic-review caveat as the package
repos. The validate workflow sets `persist-credentials: false` — no
git operations there.

**Race handled.** The triggering validate run checked
`workflow_run.head_sha`; the release checks out main's _current_
HEAD. The `before:init` validator run re-gates at the release
commit — the preset-repo equivalent of the package repos' oxc
re-verification.

**Accepted trade-off (from D-4).** Renovate automerges and other
chore-only pushes to main cut patch releases with no consumer-visible
preset change: release + changelog entry + floating-tag move, content
identical. Harmless to consumers (the preset body is unchanged),
noisy in the release history — same property the package repos
accept.

**Reopens when.** Release noise becomes a real cost — then gate the
release job on commits since the last tag touching `default.json`,
or on commit types, before the release-it step.

## D-6 — Three settings taken from alchemy-setup

**Decision.** The preset sets `osvVulnerabilityAlerts: true`,
`platformAutomerge: false` and `automergeStrategy: squash`, which
alchemy-setup's `renovate.json` set first (its
`infra/ansible/docs/agents/renovate-automerge.md`, owner's rulings of
2026-12-07 and 2026-12-08). Every project extends this preset (owner,
2026-12-09), so a practice one project proved belongs here.

**Why.** `osv.dev` adds vulnerability data GitHub's alerts may lack.
Renovate merging by itself needs no per-repository setting for
GitHub's auto-merge, which a one-time setup cannot switch on, and it
merges only a branch whose every check passed. A squash merge gives a
linear history of commits GitHub signs; GitHub cannot sign the
commits of a rebase merge (GitHub's "About commit signature
verification").

**Not taken.** alchemy-setup's top-level `minimumReleaseAge: "3 days"`:
it applies to every datasource, while Renovate ships its cooldown
presets only for datasources whose releases carry a timestamp
(`security:minimumReleaseAge{Crate,Npm,Pypi}`, renovate 44.39.2,
`lib/config/presets/internal/security.preset.ts`), whose comment says
a cooldown on update types without one "results in updates that will
never come". Its `rebaseWhen: behind-base-branch`, its lock file
automerge and its group "the gate and CI" stay alchemy-setup's own.

**Reopens when.** `osvVulnerabilityAlerts` leaves Renovate's
experimental options with a changed behaviour, or a project needs
GitHub's own auto-merge.

## D-7 — Lock file maintenance is automerged

**Decision.** `lockFileMaintenance.automerge: true`, as alchemy-setup
set it (owner, 2026-12-07); D-6 had left it to alchemy-setup, for no
reason specific to it (owner, 2026-12-09).

**Why.** `config:best-practices` already runs it weekly
(`:maintainLockFilesWeekly`); it changes only the lock file, and the
required checks gate its merge as they gate the development
dependencies this preset already automerges.

**Not yet.** `rebaseWhen: behind-base-branch`: Renovate's `auto` turns
into it only for an automerged update, a keep-updated label, or a
platform that reports up-to-date branches as required (renovate
44.39.2, `lib/workers/repository/update/branch/reuse.ts`), and on
alchemy-setup, whose `main` requires them, `auto` rebased its pull
requests only on a conflict. It joins the preset if every project's
`main` requires up-to-date branches, which is the owner's to rule.

**Reopens when.** A lock file update breaks a project although its
checks passed.

## D-8 — Catalog entries automerge, and branches stay up to date

**Decision** (owner, 2026-12-09). Two rulings for monorepos, most of
the owner's projects:

1. The automerge rule for patch and minor updates matches
   `pnpm.catalog.*` as well as `devDependencies`. Renovate gives a
   catalog entry its own dependency type, `pnpm.catalog.default` for
   the default catalog (renovate 44.39.2,
   `lib/modules/manager/npm/extract/common/catalogs.ts`), and
   `matchDepTypes` takes a pattern (`matchRegexOrGlobList`), so
   before this the rule matched nothing a project declares through
   `catalog:`.
2. `rebaseWhen: behind-base-branch`, and every project's `main`
   requires up-to-date branches (docs/consumer-setup.md part 3).

**Why.** In a monorepo almost every dependency is a catalog entry, so
without it the preset automerged almost nothing. A catalog does not
say whether an entry is a development dependency: runtime packages
automerge too, gated by the required checks, the three-day npm
cooldown, and majors still waiting for the owner. A branch tested
against the current `main` is what an up-to-date requirement
guarantees; Renovate's `auto` did not keep the waiting pull requests
up to date on alchemy-setup (D-7, "Not yet"). Each push to `main`
costs one more CI run per open Renovate pull request.

**Reopens when.** A runtime package's minor or patch update breaks a
project although its checks passed, or the extra CI runs become a
real cost.

**Superseded in part.** That every project's `main` requires
up-to-date branches is superseded by D-14; `rebaseWhen:
behind-base-branch` stays.

## D-9 — Consumers pin an exact release; no floating tag, supersedes D-2

**Decision** (owner, 2026-12-10). A project extends one exact
release, `github>theodrosyimer/renovate-config#vX.Y.Z`, always. The
release no longer moves a floating major tag: the `after:release`
hook that ran `git tag --force` and `git push --force` is gone, and
the tag ruleset protects every `v*` tag. This repository's own
`renovate.jsonc` is the one reference with no tag.

**Why.** A project's preset changes only through a pull request its
checks test, as any other dependency's does. Renovate's
`renovate-config` manager proposes each release: it reads the
`extends` of every Renovate configuration file and updates a
`github>`, `gitlab>` or `gitea>` preset whose tag is set, through the
matching tags datasource; a preset with no tag is skipped
(`unspecified-version`), and so is a `local>` one
(`unsupported-datasource`) (renovate 44.39.2 and 45.16.3,
`lib/modules/manager/renovate-config/extract.ts`;
docs.renovatebot.com/modules/manager/renovate-config).

**This repository, with no tag.** Pinned to its own release, each
merged bump is a `chore` push to `main`, which cuts another release
(D-5), which Renovate proposes again: one release per merge, without
end. With no tag, Renovate reads the preset from `main`, the version
the validator just checked, and never proposes a bump.

**Consequence for D-5.** D-5 accepted chore-only releases as harmless
to consumers. Under exact pins each of them is one more pull request
and CI run in every project, the cost D-5's "Reopens when" names.

**Reopens when.** A project needs to follow a major without a pull
request per release.

## D-10 — The preset's own releases arrive at once

**Decision** (owner, 2026-12-10). The first package rule, the owner's
own packages, lists `theodrosyimer/renovate-config` beside the npm
packages: a new release of the preset reaches each project at once,
grouped with them, and merges by itself once the project's required
checks pass. A major still waits for approval on the Dependency
Dashboard: the majors rule comes later in `packageRules`, and a later
rule wins.

**Why.** Under exact pins (D-9) each release is a pull request in
every project. Renovate's `renovate-config` manager names the
dependency after the preset's repository, `theodrosyimer/renovate-config`,
and gives it no dependency type (renovate 45.16.3,
`lib/modules/manager/renovate-config/extract.ts`); `matchPackageNames`
compares the package name, which defaults to that name
(`lib/workers/repository/extract/manager-files.ts`). So before this it
matched no automerge rule: it waited for the weekly schedule and the
owner's merge in each project.

**Reopens when.** A preset release breaks a project although its
checks passed.

## D-11 — The setup command writes its own release

**Decision** (2026-12-10). `renovate-config setup` writes the preset
at the release the command itself is, read from its own
`package.json`'s `version`, never from the network. So
`.release-it.json`'s npm plugin is on, with `publish: false`: each
release bumps `package.json`'s version with its tag, which `npm: false`
did not, and `package.json` starts at `1.0.1`, the latest tag.

**Why.** A command and the preset it writes are then one release, and
the setup works offline. With the npm plugin on, release-it reads the
current version from `package.json` (`pnpm release:dry`: "Let's
release @thyi/renovate-config (currently at 1.0.1)"), so it starts at
the latest tag or the next release would be computed from `0.0.0`.

**Reopens when.** The command is published (plan, step 8): the npm
plugin then publishes too.

## D-12 — The release workflow publishes the setup command — **release workflow superseded by D-15**

**Decision** (owner, 2026-12-10). `@thyi/renovate-config` is an npm
package, released with release-it-config's settings for one
(`docs/settings-by-kind-of-project.md` there): release-it bumps
`package.json`, tags and creates the GitHub release with
`npm.publish: false`, and `release.yml` then builds and runs
`pnpm publish --access public` through OIDC trusted publishing.
`release.yml` is the owner's template, templates
`dev-config/github/.github/workflows/npm-registry/pnpm11+/release.yml`,
with two changes only: it runs after this repository's `validate`
workflow, and its three actions are pinned to the digests
`validate.yml` already uses. D-11's npm plugin stays as it is: it
bumps, the workflow publishes. `npm.skipChecks` goes: with
`publish: false` the plugin returns before it reads it (release-it
21.0.2, `lib/plugin/npm/npm.js`, as release-it-config measured).

**The first version.** npm cannot set a trusted publisher for a
package that does not exist yet (npm/cli#8544, quoted in oxc-config's
release workflow), so the workflow's publish step fails until the
owner publishes the first version by hand from its tag and adds the
workflow as the package's trusted publisher.

**Reopens when.** release-it-config's setup writes the release
workflow and the release settings: this repository then takes them.

## D-13 — Only what a project gets cuts a release; ends D-5's trade-off

**Decision** (2026-12-10). `.release-it.json`'s commit types are
release-it-config's (its `ead7217`): `feat`, `fix`, `perf` and
`revert` bump; `docs`, `style` and `refactor` reach the changelog
only; `chore`, `test`, `build` and `ci` are hidden. With D-12's
workflow, which publishes only a release release-it cut (release-it-
config's `bff16df`), a push of those alone cuts and publishes nothing.

**Why.** The types carried `hidden: true`, which
`conventional-changelog-conventionalcommits` 10.4.0 no longer reads, so
every commit cut a release, `chore(deps)` included (release-it-config
measured it with release-it 21.0.2). Under exact pins (D-9) each such
release was one more pull request and CI run in every project, the
cost D-5 accepted. Here, after the change, `pnpm release:dry` at
`v1.3.1` answered "No new version to release".

**Reopens when.** A change consumers need lands under a hidden type.

## D-14 — No branch protection asked of a project; supersedes part of D-8

**Decision** (owner, 2026-12-10). The setup leaves the owner nothing
to do by hand: it no longer prints "mark the CI jobs as required
status checks" nor "require branches to be up to date", and sets
neither. A project's own branch protection stays as it is.

**Why.** Both settings guard merges by people only. Renovate merges
its own pull requests (`platformAutomerge: false`, D-6), and only a
branch whose every check run succeeded, was skipped or was neutral:
any failure is red, anything pending yellow, and a branch with no
check at all stays yellow and is never merged (renovate 45.16.3,
`lib/modules/platform/github/index.ts`, `getBranchStatus`). With
`rebaseWhen: behind-base-branch` it rebases a branch that is behind
its base instead of reusing it
(`lib/workers/repository/update/branch/reuse.ts`), which runs its
checks again before any merge.

**Reopens when.** A Renovate pull request merges on a `main` that
moved after its checks ran, and breaks it.

## D-15 — The release is release-it-config's setup; supersedes D-3 and D-12's workflow

**Decision** (owner, 2026-12-10). This repository is set up by
`pnpm dlx @thyi/release-it-config@1.0.1 setup --target npm`, as
D-12 said it would be once that setup wrote the release workflow:

- `.release-it.json` extends `./node_modules/@thyi/release-it-config`;
  its first `before:init` hook stops a release whose shared
  configuration is not installed, and `renovate-config-validator`
  stays the second. Every other setting it held equals the shared
  configuration's (`jq -S` of both, `.hooks` and `.git.tagName` left
  out: identical), so the release does not change.
- `git.tagName` goes: release-it writes the next tag in the latest
  tag's form, `v${version}` after `v1.4.0` (release-it 21.0.2,
  `lib/plugin/GitBase.js`, `tagTemplate`).
- `release.yml` is the setup's: the template with the format check
  (`pnpm oxfmt --check`) before the build, the rest unchanged.
- `package.json` takes the setup's pins, release-it 21.1.3 and
  `@release-it/conventional-changelog` 12.0.2, with
  `@thyi/release-it-config` 1.0.1, which Renovate keeps current, and
  the script `release:first-publish`.
- `pnpm-workspace.yaml` excludes `@thyi/*` from pnpm's release age:
  `pnpm install` (pnpm 12.11.2) refused nothing, but wrote
  `'@thyi/release-it-config@1.0.1'` there itself, a version minutes
  old; the scope is what docs/consumer-setup.md, part 4, asks of
  every pnpm project. pnpm's default `minimumReleaseAge`, not
  written out, stays non-strict.

`pnpm release:dry` then answered "No new version to release" over the
four `docs` commits since `v1.4.0`.

**Why.** release-it-config is the source of truth of every project's
release configuration and release workflow (AGENTS.md).

**Reopens when.** This repository needs a release setting the shared
configuration does not give.

## D-16 — Renovate keeps `.nvmrc` on the latest LTS, merging by itself

**Decision** (2026-12-11). A package rule merges the `nvm` manager's
patch and minor updates of `.nvmrc` by themselves once every check of
the branch passed; a new major waits for the Dependency Dashboard, as
every major does. The owner's daily script stops writing the `.nvmrc`
of a project that extends this preset, which left an uncommitted
change in every repository (owner, 2026-12-11).

**Why.** Renovate already reads `.nvmrc` (the `nvm` manager,
`managerFilePatterns` `(^|/)\.nvmrc$`; the Dependency Dashboard listed
`node v26.15.0` there), and its `node` versioning counts a version
stable only once its major has reached LTS (renovate 45.16.3,
`lib/modules/versioning/node/index.ts`, `isStable`): it proposes the
latest LTS, the owner's Node policy. Without the rule its pull
request matched no automerge rule and waited for the owner.

**Reopens when.** A Node patch or minor breaks a project although its
checks passed.

## D-17 — `.nvmrc` updates arrive at any time, not weekly

**Decision** (2026-12-11). D-16's rule for the `nvm` manager also sets
`schedule: ["at any time"]`: a Node patch or minor update of `.nvmrc` is
proposed on Renovate's next run, not on the weekly schedule.

**Why.** The owner's daily job installs a new Node LTS at 03:00 and
uninstalls the one it replaces (dotfiles `zsh/custom/node.zsh`,
`fnm uninstall "$previous_lts_version"`), and `fnm exec`, through which
`node` and `pnpm` run, installs nothing: on a version it lacks it stops
("Requested version v24.13.0 is not currently installed", measured
2026-12-11). A `.nvmrc` left on the old version for up to a week would
stop every command in that project. Node releases carry no npm
cooldown (the preset's three days are npm's), so nothing holds the
update back but the schedule, which this rule lifts.

**Reopens when.** A Node release must wait before projects take it.

**Since.** The owner's daily job keeps a replaced version installed
while a project's `.nvmrc` still names it (dotfiles `3896f81`,
2026-12-11), so a late update no longer stops a project; the rule stays,
for projects to take each LTS within hours.

## D-18 — The release age settings the owner uses everywhere

**Decision** (owner, 2026-12-11). The setup aligns every pnpm project's
`pnpm-workspace.yaml` on `minimumReleaseAge: 4320` and on
`@thyi/*`, `@types/node` and `typescript` in
`minimumReleaseAgeExclude`, replacing another age and keeping the other
packages a project excludes. Before, it wrote `1440` and `@thyi/*` and
kept any age already there.

**Why.** These are the settings of the owner's template (templates
`dev-config/pnpm/pnpm-workspace.yaml`) and of edec, ty, better-date,
memoized-dsl-decisions and ai-daw-session-assistant, set by hand;
three days is Renovate's npm cooldown, so a pull request Renovate
opens installs.

**Reopens when.** A project needs another age.
