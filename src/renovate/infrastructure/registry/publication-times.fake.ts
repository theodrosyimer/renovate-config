/** The registry's publication times as a test sets them: public fields only. */
import type {
  PackageVersion,
  PublicationTimesPort,
  PublishedPackage,
} from '#/renovate/slices/set-up-project/publication-times.port'

export class PublicationTimesFake implements PublicationTimesPort {
  publishedPackages: Array<PublishedPackage> = []
  requestedPackages: Array<Array<PackageVersion>> = []

  findPublicationTimes(packages: Array<PackageVersion>): Promise<Array<PublishedPackage>> {
    this.requestedPackages.push(packages)

    return Promise.resolve(this.publishedPackages)
  }
}
