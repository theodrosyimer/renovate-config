/**
 * Sets a project up, from its root: writes `renovate.jsonc` extending the preset at the given
 * release, or raises to it the older release a project already extends; in a pnpm project, aligns
 * `pnpm-workspace.yaml` on the release age settings, raising the age only when no lockfile entry
 * is younger than it, since pnpm would then refuse every install; removes Dependabot's
 * version-update file, whose updates Renovate makes; on the project's GitHub repository, turns off
 * Dependabot's security updates and closes the pull requests Dependabot opened. A Renovate
 * configuration that does not extend the preset is refused before anything is written or removed:
 * nothing of it is removed before I assess it; so is Dependabot's file, until I allow its path.
 */
import { z } from 'zod'

import type { Executable } from '#/core/executable'
import {
  getPresetReference,
  isExtendingPreset,
  raisePresetRelease,
} from '#/renovate/contracts/preset'
import {
  DEPENDABOT_CONFIGURATION_PATHS,
  LOCKFILE_PATH,
  PACKAGE_JSON_PATH,
  RENOVATE_CONFIGURATION_PATH,
  RENOVATE_CONFIGURATION_PATHS,
  WORKSPACE_PATH,
} from '#/renovate/contracts/project-layout'
import type { GitHubPort } from '#/renovate/slices/set-up-project/github.port'
import {
  findYoungEntries,
  isExcludedPackage,
  readLockfileEntries,
} from '#/renovate/slices/set-up-project/lockfile-release-age'
import type { ProjectPort } from '#/renovate/slices/set-up-project/project.port'
import type {
  PublicationTimesPort,
  PublishedPackage,
} from '#/renovate/slices/set-up-project/publication-times.port'
import {
  MINIMUM_RELEASE_AGE,
  addReleaseAgeSettings,
  getAlignedExclusions,
  getMinimumReleaseAge,
} from '#/renovate/slices/set-up-project/release-age-settings'
import {
  DestructiveSetupError,
  ExistingRenovateConfigurationError,
} from '#/renovate/slices/set-up-project/set-up-project.errors'

export type SetUpProjectInput = {
  /** The preset's release the project extends: the setup command's own version. */
  presetRelease: string
  /** The time the setup runs: a lockfile entry's age is counted to it. */
  now: Temporal.Instant
  /** The project's files I let the setup remove. */
  allowed: ReadonlyArray<string>
}

export type GitHubOutcome =
  | { _tag: 'NoGitHubRepository' }
  | { _tag: 'GitHubConfigured'; repository: string; closedPullRequests: Array<number> }

export type ReleaseAgeOutcome =
  | { _tag: 'NoPnpmProject' }
  | { _tag: 'ReleaseAgeAligned' }
  | {
      _tag: 'ReleaseAgeKept'
      /** The age the workspace keeps: its own, or pnpm's default. */
      minimumReleaseAge: number
      /** The lockfile entries younger than the settings' age, oldest first. */
      youngEntries: Array<PublishedPackage>
      /** When the last of them is old enough: a run of the setup from then on raises the age. */
      oldEnoughAt: Temporal.Instant
    }

export type SetUpProjectAnswer =
  | {
      _tag: 'SetUp'
      written: Array<string>
      removed: Array<string>
      releaseAge: ReleaseAgeOutcome
      gitHub: GitHubOutcome
    }
  | { _tag: 'Refused'; error: ExistingRenovateConfigurationError | DestructiveSetupError }

/** The comment each Dependabot pull request is closed with. */
export const DEPENDABOT_CLOSING_COMMENT =
  "Closed by renovate-config's setup: Dependabot's security updates are off on this repository, and Renovate opens the dependency pull requests, vulnerability fixes included."

const packageJsonSchema = z.looseObject({
  renovate: z.unknown().optional(),
  packageManager: z.string().optional(),
})

type PackageJson = z.infer<typeof packageJsonSchema>

type RenovateConfiguration = { path: string; extendsPreset: boolean }

const readPackageJson = (project: ProjectPort): PackageJson | undefined => {
  const text = project.readText(PACKAGE_JSON_PATH)

  if (text === undefined) return undefined

  return packageJsonSchema.parse(JSON.parse(text))
}

/** The project's Renovate configuration, the first file Renovate would read it from. */
const findRenovateConfiguration = (
  project: ProjectPort,
  packageJson: PackageJson | undefined,
): RenovateConfiguration | undefined => {
  for (const path of RENOVATE_CONFIGURATION_PATHS) {
    const text = project.readText(path)

    if (text !== undefined) return { path, extendsPreset: isExtendingPreset(text) }
  }

  if (packageJson?.renovate === undefined) return undefined

  return {
    path: PACKAGE_JSON_PATH,
    extendsPreset: isExtendingPreset(JSON.stringify(packageJson.renovate)),
  }
}

const isPnpmProject = (project: ProjectPort, packageJson: PackageJson | undefined): boolean =>
  project.readText(LOCKFILE_PATH) !== undefined ||
  project.readText(WORKSPACE_PATH) !== undefined ||
  packageJson?.packageManager?.startsWith('pnpm@') === true

/** The Renovate configuration the setup writes: the preset at one exact release, nothing else. */
const createRenovateConfiguration = (presetRelease: string): string =>
  `{\n  "$schema": "https://docs.renovatebot.com/renovate-schema.json",\n  "extends": ["${getPresetReference(presetRelease)}"],\n}\n`

export class SetUpProjectHandler implements Executable<
  SetUpProjectInput,
  Promise<SetUpProjectAnswer>
> {
  readonly project: ProjectPort
  readonly gitHub: GitHubPort
  readonly publicationTimes: PublicationTimesPort

  constructor(project: ProjectPort, gitHub: GitHubPort, publicationTimes: PublicationTimesPort) {
    this.project = project
    this.gitHub = gitHub
    this.publicationTimes = publicationTimes
  }

  async execute({ presetRelease, now, allowed }: SetUpProjectInput): Promise<SetUpProjectAnswer> {
    const packageJson = readPackageJson(this.project)
    const configuration = findRenovateConfiguration(this.project, packageJson)

    if (configuration !== undefined && !configuration.extendsPreset) {
      return { _tag: 'Refused', error: new ExistingRenovateConfigurationError(configuration.path) }
    }

    const removed = DEPENDABOT_CONFIGURATION_PATHS.filter(
      (path) => this.project.readText(path) !== undefined,
    )
    const refused = removed.filter((path) => !allowed.includes(path))

    if (refused.length > 0)
      return { _tag: 'Refused', error: new DestructiveSetupError(refused, removed) }

    const written: Array<string> = []

    this.extendPreset(configuration?.path ?? RENOVATE_CONFIGURATION_PATH, presetRelease, written)

    const releaseAge: ReleaseAgeOutcome = isPnpmProject(this.project, packageJson)
      ? await this.alignReleaseAge(now, written)
      : { _tag: 'NoPnpmProject' }

    for (const path of removed) this.project.removeFile(path)

    return { _tag: 'SetUp', written, removed, releaseAge, gitHub: this.configureGitHub() }
  }

  /** Writes the Renovate configuration, or raises the release the project's own already extends. */
  extendPreset(path: string, presetRelease: string, written: Array<string>): void {
    const text = this.project.readText(path)
    const extending =
      text === undefined
        ? createRenovateConfiguration(presetRelease)
        : raisePresetRelease(text, presetRelease)

    if (extending === text) return

    this.project.writeText(path, extending)
    written.push(path)
  }

  /** Aligns the workspace, raising its age unless a lockfile entry is younger than the new one. */
  async alignReleaseAge(now: Temporal.Instant, written: Array<string>): Promise<ReleaseAgeOutcome> {
    const workspace = this.project.readText(WORKSPACE_PATH)
    const youngEntries = await this.findEntriesTooYoungToRaise(workspace, now)
    const { changed, text } = addReleaseAgeSettings(workspace, {
      raiseAge: youngEntries.length === 0,
    })

    if (changed) {
      this.project.writeText(WORKSPACE_PATH, text)
      written.push(WORKSPACE_PATH)
    }

    const last = youngEntries.at(-1)

    if (last === undefined) return { _tag: 'ReleaseAgeAligned' }

    return {
      _tag: 'ReleaseAgeKept',
      minimumReleaseAge: getMinimumReleaseAge(workspace),
      youngEntries,
      oldEnoughAt: last.publishedAt.add({ minutes: MINIMUM_RELEASE_AGE }),
    }
  }

  /** The lockfile entries the settings' age would refuse; none when the age is not raised. */
  async findEntriesTooYoungToRaise(
    workspace: string | undefined,
    now: Temporal.Instant,
  ): Promise<Array<PublishedPackage>> {
    const lockfile = this.project.readText(LOCKFILE_PATH)

    if (lockfile === undefined || getMinimumReleaseAge(workspace) >= MINIMUM_RELEASE_AGE) return []

    const excluded = getAlignedExclusions(workspace)
    const published = await this.publicationTimes.findPublicationTimes(
      readLockfileEntries(lockfile),
    )

    return findYoungEntries(
      published.filter(({ name }) => !isExcludedPackage(name, excluded)),
      MINIMUM_RELEASE_AGE,
      now,
    )
  }

  configureGitHub(): GitHubOutcome {
    const repository = this.gitHub.findRepository()

    if (repository === undefined) return { _tag: 'NoGitHubRepository' }

    this.gitHub.turnOffSecurityUpdates(repository)
    const closedPullRequests = this.gitHub.listDependabotPullRequests(repository)

    for (const number of closedPullRequests)
      this.gitHub.closePullRequest(repository, number, DEPENDABOT_CLOSING_COMMENT)

    return { _tag: 'GitHubConfigured', repository, closedPullRequests }
  }
}
