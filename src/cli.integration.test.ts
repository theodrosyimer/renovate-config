/**
 * The command line as a project runs it, in a scratch project with no GitHub repository: the exit
 * code it answers with, as `COMMAND_LINE.exitCodes` promises, and what it prints.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'
import { z } from 'zod'

import { COMMAND_LINE } from '#/renovate/contracts/command-line'
import {
  type ScratchProject,
  createPackageJsonFixture,
  createRenovateConfigurationFixture,
  createScratchProjectFixture,
} from '#/renovate/infrastructure/project/scratch-project.fixture'

const CLI = resolve(import.meta.dirname, 'cli.ts')

/** The release the command writes: this package's own version. */
const OWN_RELEASE = z
  .object({ version: z.string() })
  .parse(JSON.parse(readFileSync(resolve(import.meta.dirname, '../package.json'), 'utf8'))).version

const NO_GITHUB =
  "no GitHub repository: the project's origin is not on github.com, so nothing changed on GitHub"

/** The answer of a run in a project that is no pnpm project and has no GitHub repository. */
const createAnswer = (written: Array<string>) => ({
  written,
  removed: [],
  releaseAge: { _tag: 'NoPnpmProject' },
  gitHub: { _tag: 'NoGitHubRepository' },
})

const scratches: Array<ScratchProject> = []

const run = (files: Record<string, string>, words: Array<string>) => {
  const scratch = createScratchProjectFixture(files)
  scratches.push(scratch)
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--conditions=@repo/source', CLI, ...words],
    { cwd: scratch.root, encoding: 'utf8' },
  )

  return {
    status,
    stdout,
    stderr,
    renovateConfiguration: scratch.project.readText('renovate.jsonc'),
  }
}

const toOutput = (lines: Array<string>): string => lines.map((line) => `${line}\n`).join('')

const toJsonLine = (value: unknown): string => `${JSON.stringify(value)}\n`

afterEach(() => {
  for (const scratch of scratches.splice(0)) scratch.remove()
})

describe('the command line', () => {
  it('exits with 0 when it sets the project up, writing the preset at its own release and printing what it did as one line of JSON', () => {
    expect(run({ 'package.json': createPackageJsonFixture() }, ['project', 'setup'])).toEqual({
      status: 0,
      stdout: toJsonLine(createAnswer(['renovate.jsonc'])),
      stderr: '',
      renovateConfiguration: createRenovateConfigurationFixture(OWN_RELEASE),
    })
  })

  it('prints what it did for a person, one line each, with --text', () => {
    expect(
      run({ 'package.json': createPackageJsonFixture() }, ['project', 'setup', '--text']),
    ).toMatchObject({ status: 0, stdout: toOutput(['wrote renovate.jsonc', NO_GITHUB]) })
  })

  it('exits with 0 in a project already set up, saying it wrote nothing', () => {
    const files = {
      'package.json': createPackageJsonFixture(),
      'renovate.jsonc': createRenovateConfigurationFixture(OWN_RELEASE),
    }

    expect(run(files, ['project', 'setup'])).toMatchObject({
      status: 0,
      stdout: toJsonLine(createAnswer([])),
    })
  })

  it('exits with 1 when the setup is refused, printing the error with its fix', () => {
    const files = {
      'package.json': createPackageJsonFixture(),
      'renovate.json': '{ "extends": ["config:recommended"] }\n',
    }

    expect(run(files, ['project', 'setup'])).toEqual({
      status: 1,
      stdout: toJsonLine({
        error: {
          code: 'configuration-not-extending',
          problem: 'renovate.json holds a Renovate configuration that does not extend the preset',
          fix: 'assess it against the preset, add github>theodrosyimer/renovate-config#v<release> to its extends by hand, then run the setup again',
          paths: ['renovate.json'],
        },
      }),
      stderr: '',
      renovateConfiguration: undefined,
    })
  })

  it('removes a Dependabot file only once --allow-destructive names it, which its fix does', () => {
    const files = {
      'package.json': createPackageJsonFixture(),
      '.github/dependabot.yml': 'version: 2\nupdates: []\n',
    }
    const allowing = ['project', 'setup', '--allow-destructive', '.github/dependabot.yml']

    expect([run(files, ['project', 'setup']), run(files, allowing)]).toMatchObject([
      {
        status: 1,
        stdout: toJsonLine({
          error: {
            code: 'destructive-action',
            problem: 'the setup would remove .github/dependabot.yml, which it did not write',
            fix: `pnpm dlx @thyi/renovate-config ${allowing.join(' ')}`,
            paths: ['.github/dependabot.yml'],
          },
        }),
        renovateConfiguration: undefined,
      },
      {
        status: 0,
        stdout: toJsonLine({
          ...createAnswer(['renovate.jsonc']),
          removed: ['.github/dependabot.yml'],
        }),
      },
    ])
  })

  it('exits with 2 on no command, an unknown one, or an option or argument the command does not take, printing the usage', () => {
    const createUsage = (problem: string) => ({
      status: 2,
      stdout: toJsonLine({
        error: {
          code: 'usage',
          problem,
          fix: `run ${COMMAND_LINE.commands['project setup'].usage}`,
        },
      }),
      stderr: '',
      renovateConfiguration: undefined,
    })
    const files = { 'package.json': createPackageJsonFixture() }

    expect([
      run(files, []),
      run(files, ['setup']),
      run(files, ['project', 'setup', '--force']),
      run(files, ['project', 'setup', 'extra']),
    ]).toEqual(
      [
        'no command was given',
        'setup is no command',
        'project setup does not take --force',
        'project setup does not take extra',
      ].map(createUsage),
    )
  })
})
