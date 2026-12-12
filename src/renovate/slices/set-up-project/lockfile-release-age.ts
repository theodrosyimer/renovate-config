/**
 * The lockfile entries a higher release age would refuse. pnpm 12 checks every entry of
 * `pnpm-lock.yaml` against `minimumReleaseAge`, not only a new resolution, so raising the age
 * while an entry is younger than it breaks every install until that entry is old enough. An entry
 * is young when it was published after the cutoff, the time the age before now; one published at
 * the cutoff is old enough, as pnpm counts it.
 */
import { parseAllDocuments } from 'yaml'
import { z } from 'zod'

import type {
  PackageVersion,
  PublishedPackage,
} from '#/renovate/slices/set-up-project/publication-times.port'

/**
 * One document of `pnpm-lock.yaml`: pnpm 12 writes two, its own version's entries first, then
 * the project's. An entry resolved from a registry holds an integrity alone; a tarball, a git
 * repository or a folder has a `tarball` or a `type`, and no registry publication time.
 */
const lockfileDocumentSchema = z.looseObject({
  packages: z
    .record(
      z.string(),
      z.looseObject({
        resolution: z.looseObject({ tarball: z.string().optional(), type: z.string().optional() }),
      }),
    )
    .optional(),
})

/** The registry packages the lockfile holds, each name and version once. */
export const readLockfileEntries = (lockfile: string): Array<PackageVersion> => {
  const keys = new Set<string>()

  for (const document of parseAllDocuments(lockfile)) {
    const { packages = {} } = lockfileDocumentSchema.parse(document.toJS() ?? {})

    for (const [key, { resolution }] of Object.entries(packages)) {
      if (resolution.tarball !== undefined || resolution.type !== undefined) continue
      keys.add(key)
    }
  }

  return [...keys].map((key) => {
    // The version follows the last `@`, the first one opening a scope
    const at = key.lastIndexOf('@')

    return { name: key.substring(0, at), version: key.substring(at + 1) }
  })
}

/** Whether `minimumReleaseAgeExclude` names the package: a pattern's `*` stands for any characters. */
export const isExcludedPackage = (name: string, patterns: ReadonlyArray<string>): boolean =>
  patterns.some((pattern) =>
    new RegExp(
      `^${pattern
        .split('*')
        .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
        .join('.*')}$`,
    ).test(name),
  )

/** The entries published after the cutoff, oldest first. */
export const findYoungEntries = (
  published: Array<PublishedPackage>,
  minimumReleaseAge: number,
  now: Temporal.Instant,
): Array<PublishedPackage> => {
  const cutoff = now.subtract({ minutes: minimumReleaseAge })

  return published
    .filter(({ publishedAt }) => Temporal.Instant.compare(publishedAt, cutoff) > 0)
    .toSorted((first, second) => Temporal.Instant.compare(first.publishedAt, second.publishedAt))
}
