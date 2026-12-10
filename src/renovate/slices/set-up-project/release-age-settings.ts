/**
 * The release age settings a pnpm project's `pnpm-workspace.yaml` needs (docs/consumer-setup.md,
 * part 4): pnpm's one-day cooldown, and the owner's packages excluded from it, so pnpm installs
 * them the day they are published. What the file already sets is kept, its comments included.
 */
import { isScalar, isSeq, parseDocument } from "yaml";

/** pnpm's own default since pnpm 11, written out: one day, in minutes. */
export const MINIMUM_RELEASE_AGE = 1440;

/** The owner's packages, which arrive the day they are published. */
export const OWN_PACKAGES_PATTERN = "@thyi/*";

export type ReleaseAgeSettings = { changed: boolean; text: string };

/** The workspace's text with the settings it lacks added; `changed` is false when it lacked none. */
export const addReleaseAgeSettings = (workspace: string | undefined): ReleaseAgeSettings => {
  const document = parseDocument(workspace ?? "");
  let changed = false;

  if (!document.has("minimumReleaseAge")) {
    document.set("minimumReleaseAge", MINIMUM_RELEASE_AGE);
    changed = true;
  }

  const excluded = document.get("minimumReleaseAgeExclude");
  if (excluded === undefined) {
    document.set("minimumReleaseAgeExclude", [OWN_PACKAGES_PATTERN]);
    changed = true;
  }
  if (
    isSeq(excluded) &&
    !excluded.items.some((item) => isScalar(item) && item.value === OWN_PACKAGES_PATTERN)
  ) {
    excluded.add(OWN_PACKAGES_PATTERN);
    changed = true;
  }

  return { changed, text: document.toString() };
};
