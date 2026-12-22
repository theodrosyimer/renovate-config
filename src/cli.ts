#!/usr/bin/env node
/**
 * The command line, run at the project's root: the folder it runs in is the project. Its command,
 * its options and the faults it answers are `COMMAND_LINE` (`renovate/contracts/command-line.ts`),
 * which the contract records: written once, there. `@thyi/contract`'s `answerCommandLine` reads its
 * words from that definition and prints what the command answers. The preset release it writes is
 * its own version.
 */
import { readFileSync } from 'node:fs'

import { answerCommandLine } from '@thyi/contract'
import { z } from 'zod'

import { COMMAND_LINE } from '#/renovate/contracts/command-line'
import { GhCliGitHub } from '#/renovate/infrastructure/github/gh-cli-github'
import { NodeProject } from '#/renovate/infrastructure/project/node-project'
import { PnpmViewPublicationTimes } from '#/renovate/infrastructure/registry/pnpm-view-publication-times'
import { MINIMUM_RELEASE_AGE } from '#/renovate/slices/set-up-project/release-age-settings'
import type {
  GitHubOutcome,
  ReleaseAgeOutcome,
} from '#/renovate/slices/set-up-project/set-up-project.handler'
import { SetUpProjectHandler } from '#/renovate/slices/set-up-project/set-up-project.handler'

/** This package's own version: `src/cli.ts` and `dist/cli.js` both sit one folder below its package.json. */
const ownPackageSchema = z.object({ version: z.string().regex(/^\d+\.\d+\.\d+$/) })

const readOwnRelease = (): string =>
  ownPackageSchema.parse(
    JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')),
  ).version

const describeGitHub = (gitHub: GitHubOutcome): Array<string> => {
  if (gitHub._tag === 'NoGitHubRepository')
    return [
      "no GitHub repository: the project's origin is not on github.com, so nothing changed on GitHub",
    ]

  return [
    `turned off Dependabot's security updates on ${gitHub.repository}`,
    ...gitHub.closedPullRequests.map(
      (number) => `closed Dependabot's pull request #${number}, and deleted its branch`,
    ),
  ]
}

const describeReleaseAge = (releaseAge: ReleaseAgeOutcome): Array<string> => {
  if (releaseAge._tag !== 'ReleaseAgeKept') return []

  return [
    `kept minimumReleaseAge at ${releaseAge.minimumReleaseAge} in pnpm-workspace.yaml: pnpm would refuse every install while these lockfile entries are younger than ${MINIMUM_RELEASE_AGE} minutes; run the setup again from ${releaseAge.oldEnoughAt.toString()} to raise it`,
    ...releaseAge.youngEntries.map(
      ({ name, version, publishedAt }) =>
        `  ${name}@${version}, published ${publishedAt.toString()}`,
    ),
  ]
}

await answerCommandLine(COMMAND_LINE, process.argv.slice(2), {
  'project setup': async ({ options }) => {
    const root = process.cwd()
    const allowed = options['allow-destructive']
    const answer = await new SetUpProjectHandler(
      new NodeProject(root),
      new GhCliGitHub(root),
      new PnpmViewPublicationTimes(root),
    ).execute({
      presetRelease: readOwnRelease(),
      now: Temporal.Now.instant(),
      allowed: typeof allowed === 'object' ? allowed : [],
    })

    if (answer._tag === 'Refused') {
      const { code, problem, fix, paths } = answer.error

      return { _tag: 'Refused', fault: { code, problem, fix, paths } }
    }
    const { written, removed, releaseAge, gitHub } = answer

    return {
      _tag: 'Done',
      value: { written, removed, releaseAge, gitHub },
      text: [
        ...(written.length > 0
          ? written.map((path) => `wrote ${path}`)
          : ['wrote nothing: the project already extends the preset']),
        ...describeReleaseAge(releaseAge),
        ...removed.map((path) => `removed ${path}: Renovate makes the updates Dependabot made`),
        ...describeGitHub(gitHub),
      ],
    }
  },
})
