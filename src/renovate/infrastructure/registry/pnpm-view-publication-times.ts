/**
 * The registry's publication times through `pnpm view <name> time --json`, run in the project's
 * root, so the registry and the credentials are the project's own, as for its installs. One call
 * per package name, a few at a time. A call that fails throws, as the GitHub adapter's do: the
 * setup can be run again.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { z } from "zod";

import type {
  PackageVersion,
  PublicationTimesPort,
  PublishedPackage,
} from "#/renovate/slices/set-up-project/publication-times.port";

const runFile = promisify(execFile);

/** How many `pnpm view` calls run at once. */
const CONCURRENT_CALLS = 16;

/** `time` maps each version, and `created` and `modified`, to an ISO 8601 time. */
const timesSchema = z.record(z.string(), z.string());

export class PnpmViewPublicationTimes implements PublicationTimesPort {
  readonly root: string;

  constructor(root: string) {
    this.root = root;
  }

  async findPublicationTimes(packages: PackageVersion[]): Promise<PublishedPackage[]> {
    const versionsByName = Map.groupBy(packages, ({ name }) => name);
    const names = [...versionsByName.keys()];
    const published: PublishedPackage[] = [];

    for (let start = 0; start < names.length; start += CONCURRENT_CALLS) {
      const batch = names.slice(start, start + CONCURRENT_CALLS);
      const times = await Promise.all(batch.map((name) => this.readTimes(name)));
      for (const [index, name] of batch.entries()) {
        for (const { version } of versionsByName.get(name) ?? []) {
          const time = times[index]?.[version];
          if (time === undefined) continue;
          published.push({ name, version, publishedAt: Temporal.Instant.from(time) });
        }
      }
    }
    return published;
  }

  async readTimes(name: string): Promise<Record<string, string>> {
    const { stdout } = await runFile("pnpm", ["view", name, "time", "--json"], {
      cwd: this.root,
      encoding: "utf8",
    });
    return timesSchema.parse(JSON.parse(stdout));
  }
}
