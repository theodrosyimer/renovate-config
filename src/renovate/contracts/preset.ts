/**
 * The preset a project extends, and how its `extends` entry is written: always one exact release
 * (never a floating major tag), whose tag is the setup command's own version, so a command and the
 * preset it writes are one release.
 */
export const PRESET = {
  repository: "theodrosyimer/renovate-config",
  description:
    "The GitHub repository a project extends the preset from, as `github>theodrosyimer/renovate-config#v<release>`: never `local>`, which Renovate never updates.",
} as const;

/** The preset's `extends` entry at one release. */
export const getPresetReference = (release: string): string =>
  `github>${PRESET.repository}#v${release}`;

/** Whether a Renovate configuration's text already extends the preset, at any release. */
export const isExtendingPreset = (text: string): boolean =>
  text.includes(`github>${PRESET.repository}`);
