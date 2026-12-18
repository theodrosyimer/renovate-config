/**
 * The release age settings a pnpm project's `pnpm-workspace.yaml` holds, the same in every one of
 * the owner's projects (owner, 2026-12-11; templates' `dev-config/pnpm/pnpm-workspace.yaml`):
 * pnpm installs nothing younger than three days, Renovate's own npm cooldown, but the owner's
 * packages, `@types/node` and `typescript`; and pnpm drops each exclusion of a version its
 * lockfile no longer resolves (owner, 2026-12-18). What else the file holds is kept, its comments
 * and the other packages it excludes included.
 */
import { isScalar, isSeq, parseDocument } from 'yaml'

/** Three days, in minutes: the cooldown Renovate's `config:best-practices` gives npm packages. */
export const MINIMUM_RELEASE_AGE = 4320

/** pnpm's own `minimumReleaseAge` when the workspace sets none: one day, since pnpm 11. */
export const PNPM_DEFAULT_MINIMUM_RELEASE_AGE = 1440

/** The packages pnpm installs the day they are published, the owner's among them. */
export const EXCLUDED_PACKAGES = ['@thyi/*', '@types/node', 'typescript'] as const

/**
 * The setting that makes `pnpm add`, `update` and `remove` drop each `minimumReleaseAgeExclude`
 * version the lockfile no longer resolves, such as one a security fix added, keeping name
 * patterns (pnpm 12.0.0-rc.4 and later; measured 2026-12-18 on 12.11.2: `pnpm add` and
 * `pnpm update --lockfile-only` dropped `left-pad@1.3.0` and kept `@thyi/*`, `pnpm install` did not).
 */
export const PRUNE_SETTING = 'minimumReleaseAgeExcludePrune'

export type ReleaseAgeSettings = { changed: boolean; text: string }

/** A string that needs quotes gets single ones, as oxfmt prints YAML, so its check passes. */
const PRINT_OPTIONS = { singleQuote: true }

/** The release age pnpm applies to the workspace: its own, else pnpm's default. */
export const getMinimumReleaseAge = (workspace: string | undefined): number => {
  const age: unknown = parseDocument(workspace ?? '').get('minimumReleaseAge')

  return typeof age === 'number' ? age : PNPM_DEFAULT_MINIMUM_RELEASE_AGE
}

/** The packages the workspace excludes once aligned: its own, then the owner's. */
export const getAlignedExclusions = (workspace: string | undefined): Array<string> => {
  const excluded = parseDocument(workspace ?? '').get('minimumReleaseAgeExclude', true)
  // A single package written as a scalar stays excluded, first in the list
  const kept = isSeq(excluded)
    ? excluded.items.flatMap((item) =>
        isScalar(item) && typeof item.value === 'string' ? [item.value] : [],
      )
    : isScalar(excluded) && typeof excluded.value === 'string'
      ? [excluded.value]
      : []

  return [...new Set([...kept, ...EXCLUDED_PACKAGES])]
}

/**
 * The workspace's text aligned on the settings; `changed` is false when it already held them.
 * `raiseAge` false keeps the age the workspace has, while a lockfile entry is younger than three
 * days: the exclusions are aligned either way.
 */
export const addReleaseAgeSettings = (
  workspace: string | undefined,
  { raiseAge }: { raiseAge: boolean },
): ReleaseAgeSettings => {
  const document = parseDocument(workspace ?? '')
  let changed = false

  if (raiseAge && document.get('minimumReleaseAge') !== MINIMUM_RELEASE_AGE) {
    document.set('minimumReleaseAge', MINIMUM_RELEASE_AGE)
    changed = true
  }

  const excluded = document.get('minimumReleaseAgeExclude', true)

  if (!isSeq(excluded)) {
    document.set('minimumReleaseAgeExclude', getAlignedExclusions(workspace))
    changed = true
  } else {
    for (const name of EXCLUDED_PACKAGES) {
      if (excluded.items.some((item) => isScalar(item) && item.value === name)) continue
      excluded.add(name)
      changed = true
    }
  }

  if (document.get(PRUNE_SETTING) !== true) {
    document.set(PRUNE_SETTING, true)
    changed = true
  }

  return { changed, text: document.toString(PRINT_OPTIONS) }
}
