/**
 * The preset a project extends, and how its `extends` entry is written: always one exact release
 * (never a floating major tag), whose tag is the setup command's own version, so a command and the
 * preset it writes are one release.
 */
export const PRESET = {
  repository: 'theodrosyimer/renovate-config',
  description:
    'The GitHub repository a project extends the preset from, as `github>theodrosyimer/renovate-config#v<release>`: never `local>`, which Renovate never updates.',
} as const

/** The preset's `extends` entry at one release. */
export const getPresetReference = (release: string): string =>
  `github>${PRESET.repository}#v${release}`

/** Whether a Renovate configuration's text already extends the preset, at any release. */
export const isExtendingPreset = (text: string): boolean =>
  text.includes(`github>${PRESET.repository}`)

const EXACT_RELEASE = /^v(?<release>\d+\.\d+\.\d+)$/u

/** The preset's `extends` entry in a Renovate configuration's text, its quotes and its tag. */
const PRESET_ENTRY = new RegExp(
  `(?<quote>["'])github>${PRESET.repository}(?:#(?<tag>[^"']*))?\\k<quote>`,
  'gu',
)

/** A release written so that text order is release order: each number at one width. */
const toOrderedText = (release: string): string =>
  release
    .split('.')
    .map((number) => number.padStart(9, '0'))
    .join('.')

const isBehind = (tag: string | undefined, release: string): boolean => {
  const extended = tag === undefined ? undefined : EXACT_RELEASE.exec(tag)?.groups?.['release']

  return extended === undefined || toOrderedText(extended) < toOrderedText(release)
}

/**
 * A Renovate configuration's text with the preset it extends raised to the release given: an
 * older release, or a tag that is no exact release, is replaced; a later one stays; nothing else in
 * the text changes.
 */
export const raisePresetRelease = (text: string, release: string): string =>
  text.replace(PRESET_ENTRY, (entry: string, quote: string, tag: string | undefined) =>
    isBehind(tag, release) ? `${quote}${getPresetReference(release)}${quote}` : entry,
  )
