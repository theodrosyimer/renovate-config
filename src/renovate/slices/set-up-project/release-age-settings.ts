/**
 * The release age settings a pnpm project's `pnpm-workspace.yaml` holds, the same in every one of
 * the owner's projects (owner, 2026-12-11; templates' `dev-config/pnpm/pnpm-workspace.yaml`):
 * pnpm installs nothing younger than three days, Renovate's own npm cooldown, but the owner's
 * packages, `@types/node` and `typescript`. What else the file holds is kept, its comments and
 * the other packages it excludes included.
 */
import { isScalar, isSeq, parseDocument } from "yaml";

/** Three days, in minutes: the cooldown Renovate's `config:best-practices` gives npm packages. */
export const MINIMUM_RELEASE_AGE = 4320;

/** The packages pnpm installs the day they are published, the owner's among them. */
export const EXCLUDED_PACKAGES = ["@thyi/*", "@types/node", "typescript"] as const;

export type ReleaseAgeSettings = { changed: boolean; text: string };

/** The workspace's text aligned on the settings; `changed` is false when it already held them. */
export const addReleaseAgeSettings = (workspace: string | undefined): ReleaseAgeSettings => {
  const document = parseDocument(workspace ?? "");
  let changed = false;

  if (document.get("minimumReleaseAge") !== MINIMUM_RELEASE_AGE) {
    document.set("minimumReleaseAge", MINIMUM_RELEASE_AGE);
    changed = true;
  }

  const excluded = document.get("minimumReleaseAgeExclude", true);
  if (!isSeq(excluded)) {
    // A single package written as a scalar stays excluded, first in the list
    const kept = isScalar(excluded) && typeof excluded.value === "string" ? [excluded.value] : [];
    document.set("minimumReleaseAgeExclude", [...new Set([...kept, ...EXCLUDED_PACKAGES])]);
    return { changed: true, text: document.toString() };
  }
  for (const name of EXCLUDED_PACKAGES) {
    if (excluded.items.some((item) => isScalar(item) && item.value === name)) continue;
    excluded.add(name);
    changed = true;
  }

  return { changed, text: document.toString() };
};
