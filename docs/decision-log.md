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

## D-2 — Floating major tag + `--force`, not a branch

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

## D-3 — release-it 21 here, despite 19 elsewhere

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
