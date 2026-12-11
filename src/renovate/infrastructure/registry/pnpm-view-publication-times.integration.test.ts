/**
 * The publication times the adapter reads through `pnpm view`, from the npm registry: versions
 * published years ago, whose times never change. It needs the network, as `pnpm install` does.
 */
import { afterEach, describe, expect, it } from "vitest";

import {
  createScratchProjectFixture,
  type ScratchProject,
} from "#/renovate/infrastructure/project/scratch-project.fixture";
import { PnpmViewPublicationTimes } from "#/renovate/infrastructure/registry/pnpm-view-publication-times";

const scratches: ScratchProject[] = [];

afterEach(() => {
  for (const scratch of scratches.splice(0)) scratch.remove();
});

describe("the publication times pnpm reads from the registry", () => {
  it("gives each version's time, and leaves out a version the registry does not hold", async () => {
    const scratch = createScratchProjectFixture({});
    scratches.push(scratch);

    const published = await new PnpmViewPublicationTimes(scratch.root).findPublicationTimes([
      { name: "yaml", version: "2.0.0" },
      { name: "yaml", version: "2.9.1" },
      { name: "yaml", version: "0.0.0-never" },
    ]);

    expect(
      published.map(({ publishedAt, ...entry }) => ({
        ...entry,
        publishedAt: publishedAt.toString(),
      })),
    ).toEqual([
      { name: "yaml", version: "2.0.0", publishedAt: "2022-04-06T08:47:16.324Z" },
      { name: "yaml", version: "2.9.1", publishedAt: "2026-09-11T20:30:10.905Z" },
    ]);
  }, 30_000);
});
