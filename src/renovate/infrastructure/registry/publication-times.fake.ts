/** The registry's publication times as a test sets them: public fields only. */
import type {
  PackageVersion,
  PublicationTimesPort,
  PublishedPackage,
} from "#/renovate/slices/set-up-project/publication-times.port";

export class PublicationTimesFake implements PublicationTimesPort {
  publishedPackages: PublishedPackage[] = [];
  requestedPackages: PackageVersion[][] = [];

  findPublicationTimes(packages: PackageVersion[]): Promise<PublishedPackage[]> {
    this.requestedPackages.push(packages);
    return Promise.resolve(this.publishedPackages);
  }
}
