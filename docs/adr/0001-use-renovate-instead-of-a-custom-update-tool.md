# 0001. Use Renovate Instead of a Custom Update Tool

**Date**: 2026-10-02

**Status**: accepted

**Deciders**: the owner

**Confidence**: high — Renovate already gives every capability the custom tool was planned for,
and the one need it does not cover has not come up since.

**Reevaluation triggers**: a recurring need to update projects that are not pushed to GitHub, or
the Mend Renovate app no longer running on the owner's repositories.

## Context

The owner's packages (`@thyi/eslint-config`, `@thyi/oxc-config`, and the owner's tools after
them) are used by many projects, and each release has to reach every one of them. The first plan
was a local web tool: a registry of project paths, a deterministic walk over them, and buttons to
update one project or all of them, served by a command runner on localhost.

That tool would have rebuilt what a dependency bot already does: finding updates, grouping them,
scheduling them, merging them once checks pass, a dashboard, and a cooldown before a release is
taken. It would also have been a service on localhost that runs commands, which any web page the
owner opens could try to reach.

## Decision

**We will propagate dependency updates, the owner's packages included, with Renovate (the Mend
app) and one shared preset, `default.json`, which every project extends.**

- The preset holds every setting projects share; a project's own rules come after it in its
  configuration.
- A project is set up once by `pnpm dlx @thyi/renovate-config setup`, which writes the
  configuration and removes Dependabot.
- Why each setting of the preset is what it is: `default.decisions.json`.

```
ALLOWED:
  ✅ A project's renovate.jsonc extends github>theodrosyimer/renovate-config#vX.Y.Z
  ✅ A project adds its own rules after the preset
FORBIDDEN:
  ❌ A service on the Mac that updates projects
  ❌ Dependabot beside Renovate in one project
```

## Consequences

### Positive

- No code to write or maintain for finding, grouping, scheduling or merging updates.
- Every update is a pull request tested by the project's own checks.
- One preset changes the behavior of every project, through one pull request per project.

### Negative

- A project that is not pushed to GitHub gets no update.
- The behavior depends on a hosted service, and on Renovate's options and their changes.

### Neutral

- Updates arrive on Renovate's schedule, weekly by default, set per rule in the preset.

## Alternatives Considered

### Alternative 1: A local web tool

A registry of project paths, a walk over them, and buttons to update one project or all, served by
a command runner on localhost. Rejected: it rebuilds what Renovate gives for no code, and its one
advantage, updating projects that exist only on the Mac, does not justify a service on localhost
that runs commands.

### Alternative 2: A shell loop

A loop running `pnpm up "@thyi/*"` in each project's folder. Kept as the way out for a project
that is not on GitHub, never as a product: it tests nothing and opens no pull request.

## References

- Renovate's documentation: https://docs.renovatebot.com
- [README.md](../../README.md) — what the preset does, and how a project is set up
- [docs/consumer-setup.md](../consumer-setup.md) — what a project does to use the preset
