/**
 * The scenarios of renovate-config/renovate/set-up-project (src/renovate/prd.json), each Given
 * written as files in a scratch project, its When run through the handler with the real disk, a
 * fake of the GitHub repository and a fake of the registry's publication times.
 */
import { afterEach, describe, expect, it } from 'vitest'

import { GitHubFake } from '#/renovate/infrastructure/github/github.fake'
import {
  type ScratchProject,
  createLockfileFixture,
  createPackageJsonFixture,
  createRenovateConfigurationFixture,
  createScratchProjectFixture,
} from '#/renovate/infrastructure/project/scratch-project.fixture'
import { PublicationTimesFake } from '#/renovate/infrastructure/registry/publication-times.fake'
import type { PublishedPackage } from '#/renovate/slices/set-up-project/publication-times.port'
import {
  DestructiveSetupError,
  ExistingRenovateConfigurationError,
} from '#/renovate/slices/set-up-project/set-up-project.errors'
import {
  DEPENDABOT_CLOSING_COMMENT,
  type SetUpProjectAnswer,
  SetUpProjectHandler,
} from '#/renovate/slices/set-up-project/set-up-project.handler'

const RELEASE = '1.0.1'

const NOW = Temporal.Instant.from('2026-12-11T02:00:00Z')

const DEPENDABOT_CONFIGURATION = 'version: 2\nupdates: []\n'

const PRUNE_SETTING = 'minimumReleaseAgeExcludePrune: true\n'

const ALIGNED_EXCLUSIONS = `minimumReleaseAgeExclude:\n  - '@thyi/*'\n  - '@types/node'\n  - typescript\n${PRUNE_SETTING}`

const scratches: Array<ScratchProject> = []

const setUp = async (
  files: Record<string, string>,
  {
    gitHub = new GitHubFake(),
    publicationTimes = new PublicationTimesFake(),
    allowed = [],
    presetRelease = RELEASE,
  }: {
    gitHub?: GitHubFake
    publicationTimes?: PublicationTimesFake
    allowed?: ReadonlyArray<string>
    presetRelease?: string
  } = {},
) => {
  const scratch = createScratchProjectFixture(files)
  scratches.push(scratch)
  const answer = await new SetUpProjectHandler(scratch.project, gitHub, publicationTimes).execute({
    presetRelease,
    now: NOW,
    allowed,
  })

  return {
    answer,
    renovateConfiguration: scratch.project.readText('renovate.jsonc'),
    workspace: scratch.project.readText('pnpm-workspace.yaml'),
  }
}

/** The files the setup wrote, or its whole answer when it refused. */
const getWritten = (answer: SetUpProjectAnswer) =>
  answer._tag === 'SetUp' ? answer.written : answer

const createGitHubFixture = (
  repository: string,
  dependabotPullRequests: Array<number> = [],
): GitHubFake => {
  const gitHub = new GitHubFake()
  gitHub.repository = repository
  gitHub.dependabotPullRequests = dependabotPullRequests

  return gitHub
}

/** The registry's publication times, each `[<name>@<version>, <ISO 8601 time>]`. */
const createPublicationTimesFixture = (times: Array<[string, string]>): PublicationTimesFake => {
  const publicationTimes = new PublicationTimesFake()
  publicationTimes.publishedPackages = times.map(([key, time]): PublishedPackage => {
    const at = key.lastIndexOf('@')

    return {
      name: key.substring(0, at),
      version: key.substring(at + 1),
      publishedAt: Temporal.Instant.from(time),
    }
  })

  return publicationTimes
}

afterEach(() => {
  for (const scratch of scratches.splice(0)) scratch.remove()
})

describe('renovate-config/renovate/set-up-project', () => {
  describe('Scenario: I set up a pnpm workspace with no Renovate configuration', () => {
    it('writes renovate.jsonc extending the preset at its own release, and aligns pnpm-workspace.yaml on the release age settings, keeping the rest', async () => {
      const { answer, renovateConfiguration, workspace } = await setUp({
        'package.json': createPackageJsonFixture(),
        'pnpm-workspace.yaml': '# the apps\npackages:\n  - apps/*\n',
      })

      expect({ answer, renovateConfiguration, workspace }).toEqual({
        answer: {
          _tag: 'SetUp',
          written: ['renovate.jsonc', 'pnpm-workspace.yaml'],
          removed: [],
          releaseAge: { _tag: 'ReleaseAgeAligned' },
          gitHub: { _tag: 'NoGitHubRepository' },
        },
        renovateConfiguration: createRenovateConfigurationFixture(RELEASE),
        workspace: `# the apps\npackages:\n  - apps/*\nminimumReleaseAge: 4320\n${ALIGNED_EXCLUSIONS}`,
      })
    })
  })

  describe('Scenario: A pnpm project with no pnpm-workspace.yaml', () => {
    it('writes pnpm-workspace.yaml holding the release age settings', async () => {
      const { workspace } = await setUp({
        'package.json': createPackageJsonFixture(),
        'pnpm-lock.yaml': createLockfileFixture({}),
      })

      expect(workspace).toBe(`minimumReleaseAge: 4320\n${ALIGNED_EXCLUSIONS}`)
    })
  })

  describe('Scenario: I set up a project that is not a pnpm project', () => {
    it('writes renovate.jsonc alone', async () => {
      const { answer, workspace } = await setUp({
        'package.json': createPackageJsonFixture(),
        'package-lock.json': '{}\n',
      })

      expect({ answer, workspace }).toEqual({
        answer: {
          _tag: 'SetUp',
          written: ['renovate.jsonc'],
          removed: [],
          releaseAge: { _tag: 'NoPnpmProject' },
          gitHub: { _tag: 'NoGitHubRepository' },
        },
        workspace: undefined,
      })
    })
  })

  describe('Scenario: A workspace with other release age settings is aligned', () => {
    it('sets minimumReleaseAge to 4320, and adds @thyi/*, @types/node and typescript after the packages it excludes', async () => {
      const { workspace } = await setUp({
        'package.json': createPackageJsonFixture({ packageManager: 'pnpm@12.11.2' }),
        'pnpm-workspace.yaml': 'minimumReleaseAge: 60\nminimumReleaseAgeExclude:\n  - foo\n',
      })

      expect(workspace).toBe(
        `minimumReleaseAge: 4320\nminimumReleaseAgeExclude:\n  - foo\n  - '@thyi/*'\n  - '@types/node'\n  - typescript\n${PRUNE_SETTING}`,
      )
    })
  })

  describe('Scenario: A workspace oxfmt formats', () => {
    it("adds @types/node and typescript in single quotes, as oxfmt prints the '@thyi/*' it holds", async () => {
      const { workspace } = await setUp({
        'package.json': createPackageJsonFixture({ packageManager: 'pnpm@12.11.2' }),
        'pnpm-workspace.yaml':
          "minimumReleaseAge: 4320\nminimumReleaseAgeExclude:\n  - '@thyi/*'\n",
      })

      expect(workspace).toBe(`minimumReleaseAge: 4320\n${ALIGNED_EXCLUSIONS}`)
    })
  })

  describe('Scenario: A workspace drops the exclusions its lockfile no longer needs', () => {
    it('adds minimumReleaseAgeExcludePrune true after minimumReleaseAgeExclude, and writes pnpm-workspace.yaml', async () => {
      const { answer, workspace } = await setUp({
        'package.json': createPackageJsonFixture({ packageManager: 'pnpm@12.11.2' }),
        'renovate.jsonc': createRenovateConfigurationFixture(RELEASE),
        'pnpm-workspace.yaml':
          "minimumReleaseAge: 4320\nminimumReleaseAgeExclude:\n  - '@thyi/*'\n  - '@types/node'\n  - typescript\n",
      })

      expect({ answer, workspace }).toEqual({
        answer: {
          _tag: 'SetUp',
          written: ['pnpm-workspace.yaml'],
          removed: [],
          releaseAge: { _tag: 'ReleaseAgeAligned' },
          gitHub: { _tag: 'NoGitHubRepository' },
        },
        workspace: `minimumReleaseAge: 4320\n${ALIGNED_EXCLUSIONS}`,
      })
    })
  })

  describe('Scenario: A project that already extends the preset', () => {
    it("raises the release it extends to the setup's own, and writes nothing else", async () => {
      const workspace = `minimumReleaseAge: 4320\n${ALIGNED_EXCLUSIONS}`
      const result = await setUp({
        'package.json': createPackageJsonFixture(),
        'renovate.jsonc': createRenovateConfigurationFixture('1.0.0'),
        'pnpm-workspace.yaml': workspace,
      })

      expect(result).toEqual({
        answer: {
          _tag: 'SetUp',
          written: ['renovate.jsonc'],
          removed: [],
          releaseAge: { _tag: 'ReleaseAgeAligned' },
          gitHub: { _tag: 'NoGitHubRepository' },
        },
        renovateConfiguration: createRenovateConfigurationFixture(RELEASE),
        workspace,
      })
    })
  })

  describe("Scenario: A project that extends the preset at the setup's own release", () => {
    it('writes nothing', async () => {
      const { answer, renovateConfiguration } = await setUp({
        'package.json': createPackageJsonFixture(),
        'renovate.jsonc': createRenovateConfigurationFixture(RELEASE),
      })

      expect({ written: getWritten(answer), renovateConfiguration }).toEqual({
        written: [],
        renovateConfiguration: createRenovateConfigurationFixture(RELEASE),
      })
    })
  })

  describe('Scenario: A project that extends a later release of the preset', () => {
    it('writes nothing, never lowering the release', async () => {
      const { answer, renovateConfiguration } = await setUp({
        'package.json': createPackageJsonFixture(),
        'renovate.jsonc': createRenovateConfigurationFixture('1.1.0'),
      })

      expect({ written: getWritten(answer), renovateConfiguration }).toEqual({
        written: [],
        renovateConfiguration: createRenovateConfigurationFixture('1.1.0'),
      })
    })
  })

  describe('Scenario: A release number with two digits is later than one with a single digit', () => {
    it('raises v1.9.0 to v1.10.0', async () => {
      const { answer, renovateConfiguration } = await setUp(
        {
          'package.json': createPackageJsonFixture(),
          'renovate.jsonc': createRenovateConfigurationFixture('1.9.0'),
        },
        { presetRelease: '1.10.0' },
      )

      expect({ written: getWritten(answer), renovateConfiguration }).toEqual({
        written: ['renovate.jsonc'],
        renovateConfiguration: createRenovateConfigurationFixture('1.10.0'),
      })
    })
  })

  describe('Scenario: A project that extends the preset at no exact release', () => {
    it("names the setup's own release", async () => {
      const { answer, renovateConfiguration } = await setUp({
        'package.json': createPackageJsonFixture(),
        'renovate.jsonc': '{ "extends": ["github>theodrosyimer/renovate-config"] }\n',
      })

      expect({ written: getWritten(answer), renovateConfiguration }).toEqual({
        written: ['renovate.jsonc'],
        renovateConfiguration: '{ "extends": ["github>theodrosyimer/renovate-config#v1.0.1"] }\n',
      })
    })
  })

  describe('Scenario: A project with its own rules beside the preset', () => {
    it('raises the release in .github/renovate.json5, and keeps everything else in it', async () => {
      const createOwnRulesFixture = (release: string) =>
        `{\n  // mine\n  extends: ['github>theodrosyimer/renovate-config#v${release}', 'group:allNonMajor'],\n  packageRules: [{ matchPackageNames: ['foo'], enabled: false }],\n}\n`
      const { answer } = await setUp({
        'package.json': createPackageJsonFixture(),
        '.github/renovate.json5': createOwnRulesFixture('1.0.0'),
      })

      expect({
        written: getWritten(answer),
        configuration: scratches.at(-1)?.project.readText('.github/renovate.json5'),
      }).toEqual({
        written: ['.github/renovate.json5'],
        configuration: createOwnRulesFixture(RELEASE),
      })
    })
  })

  describe('Scenario: A package.json whose renovate key extends the preset', () => {
    it('raises the release in package.json, and keeps everything else in it', async () => {
      const createExtendingPackageJsonFixture = (release: string) =>
        createPackageJsonFixture({
          renovate: { extends: [`github>theodrosyimer/renovate-config#v${release}`] },
          scripts: { test: 'vitest run' },
        })
      const { answer } = await setUp({ 'package.json': createExtendingPackageJsonFixture('1.0.0') })

      expect({
        written: getWritten(answer),
        packageJson: scratches.at(-1)?.project.readText('package.json'),
      }).toEqual({
        written: ['package.json'],
        packageJson: createExtendingPackageJsonFixture(RELEASE),
      })
    })
  })

  describe('Scenario: A project with its own Renovate configuration', () => {
    it('refuses with ExistingRenovateConfigurationError, naming renovate.json, and changes nothing, on the disk or on GitHub', async () => {
      const gitHub = createGitHubFixture('acme/tool', [3])
      const { answer, renovateConfiguration, workspace } = await setUp(
        {
          'package.json': createPackageJsonFixture(),
          'pnpm-lock.yaml': createLockfileFixture({}),
          'renovate.json': '{ "extends": ["config:recommended"] }\n',
          '.github/dependabot.yml': DEPENDABOT_CONFIGURATION,
        },
        { gitHub },
      )

      expect({
        answer,
        renovateConfiguration,
        workspace,
        dependabotConfiguration: scratches.at(-1)?.project.readText('.github/dependabot.yml'),
        turnedOff: gitHub.securityUpdatesTurnedOff,
        closed: gitHub.closedPullRequests,
      }).toStrictEqual({
        answer: { _tag: 'Refused', error: new ExistingRenovateConfigurationError('renovate.json') },
        renovateConfiguration: undefined,
        workspace: undefined,
        dependabotConfiguration: DEPENDABOT_CONFIGURATION,
        turnedOff: [],
        closed: [],
      })
    })
  })

  describe('Scenario: A Renovate configuration in package.json', () => {
    it('refuses with ExistingRenovateConfigurationError, naming package.json', async () => {
      const { answer } = await setUp({
        'package.json': createPackageJsonFixture({ renovate: { extends: ['config:recommended'] } }),
      })

      expect(answer).toStrictEqual({
        _tag: 'Refused',
        error: new ExistingRenovateConfigurationError('package.json'),
      })
    })
  })

  describe("Scenario: The project's GitHub repository has Dependabot pull requests", () => {
    it("turns off Dependabot's security updates and closes each of its pull requests with the comment", async () => {
      const gitHub = createGitHubFixture('acme/tool', [3, 4])
      const { answer } = await setUp({ 'package.json': createPackageJsonFixture() }, { gitHub })

      expect({
        answer,
        turnedOff: gitHub.securityUpdatesTurnedOff,
        closed: gitHub.closedPullRequests,
      }).toEqual({
        answer: {
          _tag: 'SetUp',
          written: ['renovate.jsonc'],
          removed: [],
          releaseAge: { _tag: 'NoPnpmProject' },
          gitHub: { _tag: 'GitHubConfigured', repository: 'acme/tool', closedPullRequests: [3, 4] },
        },
        turnedOff: ['acme/tool'],
        closed: [
          { repository: 'acme/tool', number: 3, comment: DEPENDABOT_CLOSING_COMMENT },
          { repository: 'acme/tool', number: 4, comment: DEPENDABOT_CLOSING_COMMENT },
        ],
      })
    })
  })

  describe('Scenario: A Dependabot version-update file is refused until I allow it', () => {
    it('refuses with DestructiveSetupError, naming the file, and changes nothing, on the disk or on GitHub', async () => {
      const gitHub = createGitHubFixture('acme/tool', [3])
      const { answer, renovateConfiguration } = await setUp(
        {
          'package.json': createPackageJsonFixture(),
          '.github/dependabot.yml': DEPENDABOT_CONFIGURATION,
        },
        { gitHub },
      )

      expect({
        answer,
        renovateConfiguration,
        dependabotConfiguration: scratches.at(-1)?.project.readText('.github/dependabot.yml'),
        turnedOff: gitHub.securityUpdatesTurnedOff,
        closed: gitHub.closedPullRequests,
      }).toStrictEqual({
        answer: {
          _tag: 'Refused',
          error: new DestructiveSetupError(['.github/dependabot.yml'], ['.github/dependabot.yml']),
        },
        renovateConfiguration: undefined,
        dependabotConfiguration: DEPENDABOT_CONFIGURATION,
        turnedOff: [],
        closed: [],
      })
    })
  })

  describe('Scenario: A Dependabot version-update file', () => {
    it('removes .github/dependabot.yml, whose updates Renovate makes, once I allow it', async () => {
      const { answer } = await setUp(
        {
          'package.json': createPackageJsonFixture(),
          '.github/dependabot.yml': DEPENDABOT_CONFIGURATION,
        },
        { gitHub: createGitHubFixture('acme/tool'), allowed: ['.github/dependabot.yml'] },
      )

      expect({
        answer,
        dependabotConfiguration: scratches.at(-1)?.project.readText('.github/dependabot.yml'),
      }).toEqual({
        answer: {
          _tag: 'SetUp',
          written: ['renovate.jsonc'],
          removed: ['.github/dependabot.yml'],
          releaseAge: { _tag: 'NoPnpmProject' },
          gitHub: { _tag: 'GitHubConfigured', repository: 'acme/tool', closedPullRequests: [] },
        },
        dependabotConfiguration: undefined,
      })
    })
  })

  describe('Scenario: A project with no GitHub repository', () => {
    it('writes the files, and answers that no GitHub repository was found, so nothing on GitHub changed', async () => {
      const gitHub = new GitHubFake()
      const { answer } = await setUp({ 'package.json': createPackageJsonFixture() }, { gitHub })

      expect({ answer, turnedOff: gitHub.securityUpdatesTurnedOff }).toEqual({
        answer: {
          _tag: 'SetUp',
          written: ['renovate.jsonc'],
          removed: [],
          releaseAge: { _tag: 'NoPnpmProject' },
          gitHub: { _tag: 'NoGitHubRepository' },
        },
        turnedOff: [],
      })
    })
  })

  describe('Scenario: A lockfile entry younger than three days keeps the current release age', () => {
    it('keeps minimumReleaseAge 1440, aligns the exclusions, and names yargs@18.2.1 and when every entry is old enough', async () => {
      const { answer, workspace } = await setUp(
        {
          'package.json': createPackageJsonFixture(),
          'pnpm-workspace.yaml': 'minimumReleaseAge: 1440\n',
          'pnpm-lock.yaml': createLockfileFixture({ entries: ['yargs@18.2.1', 'zod@4.6.7'] }),
        },
        {
          publicationTimes: createPublicationTimesFixture([
            ['yargs@18.2.1', '2026-12-08T03:08:43Z'],
            ['zod@4.6.7', '2026-11-20T10:00:00Z'],
          ]),
        },
      )

      // A Temporal.Instant has no own field to compare, so each is compared as its ISO 8601 text
      const releaseAge =
        answer._tag === 'SetUp' && answer.releaseAge._tag === 'ReleaseAgeKept'
          ? {
              ...answer.releaseAge,
              youngEntries: answer.releaseAge.youngEntries.map(({ publishedAt, ...entry }) => ({
                ...entry,
                publishedAt: publishedAt.toString(),
              })),
              oldEnoughAt: answer.releaseAge.oldEnoughAt.toString(),
            }
          : answer
      expect({ releaseAge, workspace }).toEqual({
        releaseAge: {
          _tag: 'ReleaseAgeKept',
          minimumReleaseAge: 1440,
          youngEntries: [{ name: 'yargs', version: '18.2.1', publishedAt: '2026-12-08T03:08:43Z' }],
          oldEnoughAt: '2026-12-11T03:08:43Z',
        },
        workspace: `minimumReleaseAge: 1440\n${ALIGNED_EXCLUSIONS}`,
      })
    })
  })

  describe('Scenario: Every lockfile entry older than three days raises the release age', () => {
    it('sets minimumReleaseAge to 4320, having asked the registry for pnpm@12.11.2 and zod@4.6.7, never for local-tool', async () => {
      const publicationTimes = createPublicationTimesFixture([
        ['zod@4.6.7', '2026-11-20T10:00:00Z'],
      ])
      const { answer, workspace } = await setUp(
        {
          'package.json': createPackageJsonFixture(),
          'pnpm-workspace.yaml': 'minimumReleaseAge: 1440\n',
          'pnpm-lock.yaml': createLockfileFixture({
            pnpmEntries: ['pnpm@12.11.2'],
            entries: ['zod@4.6.7'],
            tarballs: ['local-tool@1.0.0'],
          }),
        },
        { publicationTimes },
      )

      expect({
        releaseAge: answer._tag === 'SetUp' ? answer.releaseAge : answer,
        workspace,
        requested: publicationTimes.requestedPackages,
      }).toEqual({
        releaseAge: { _tag: 'ReleaseAgeAligned' },
        workspace: `minimumReleaseAge: 4320\n${ALIGNED_EXCLUSIONS}`,
        requested: [
          [
            { name: 'pnpm', version: '12.11.2' },
            { name: 'zod', version: '4.6.7' },
          ],
        ],
      })
    })
  })

  describe('Scenario: An entry exactly three days old does not hold the release age back', () => {
    it('sets minimumReleaseAge to 4320 for an entry published at the cutoff', async () => {
      const { answer, workspace } = await setUp(
        {
          'package.json': createPackageJsonFixture(),
          'pnpm-workspace.yaml': 'minimumReleaseAge: 1440\n',
          'pnpm-lock.yaml': createLockfileFixture({ entries: ['yargs@18.2.1'] }),
        },
        {
          publicationTimes: createPublicationTimesFixture([
            ['yargs@18.2.1', '2026-12-08T02:00:00Z'],
          ]),
        },
      )

      expect({
        releaseAge: answer._tag === 'SetUp' ? answer.releaseAge : answer,
        workspace,
      }).toEqual({
        releaseAge: { _tag: 'ReleaseAgeAligned' },
        workspace: `minimumReleaseAge: 4320\n${ALIGNED_EXCLUSIONS}`,
      })
    })
  })

  describe('Scenario: A young entry of an excluded package does not hold the release age back', () => {
    it('sets minimumReleaseAge to 4320 although @thyi/contract and typescript are a day old', async () => {
      const { answer, workspace } = await setUp(
        {
          'package.json': createPackageJsonFixture(),
          'pnpm-workspace.yaml': 'minimumReleaseAge: 1440\n',
          'pnpm-lock.yaml': createLockfileFixture({
            entries: ['@thyi/contract@0.1.0', 'typescript@7.0.2'],
          }),
        },
        {
          publicationTimes: createPublicationTimesFixture([
            ['@thyi/contract@0.1.0', '2026-12-10T00:00:00Z'],
            ['typescript@7.0.2', '2026-12-10T00:00:00Z'],
          ]),
        },
      )

      expect({
        releaseAge: answer._tag === 'SetUp' ? answer.releaseAge : answer,
        workspace,
      }).toEqual({
        releaseAge: { _tag: 'ReleaseAgeAligned' },
        workspace: `minimumReleaseAge: 4320\n${ALIGNED_EXCLUSIONS}`,
      })
    })
  })
})
