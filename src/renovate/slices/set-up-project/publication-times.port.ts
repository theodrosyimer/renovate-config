/** A package at one version, as a lockfile names it. */
export type PackageVersion = { name: string; version: string }

/** A package version and the time its registry published it. */
export type PublishedPackage = PackageVersion & { publishedAt: Temporal.Instant }

/** When the project's registry published each package version, as pnpm reads it. */
export interface PublicationTimesPort {
  /** The publication time of each version given; a version the registry gives no time for is left out. */
  findPublicationTimes: (packages: Array<PackageVersion>) => Promise<Array<PublishedPackage>>
}
