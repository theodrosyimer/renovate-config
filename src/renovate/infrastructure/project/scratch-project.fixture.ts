/**
 * A project in a scratch folder, its files given by path: what a scenario's Given holds. Each test
 * makes its own and removes it.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { NodeProject } from '#/renovate/infrastructure/project/node-project'

export type ScratchProject = {
  root: string
  project: NodeProject
  /** Makes the folder a git repository whose `origin` is the URL given. */
  setOrigin: (url: string) => void
  remove: () => void
}

export const createScratchProjectFixture = (files: Record<string, string>): ScratchProject => {
  const root = mkdtempSync(join(tmpdir(), 'renovate-config-'))
  const project = new NodeProject(root)

  for (const [path, text] of Object.entries(files)) project.writeText(path, text)

  return {
    root,
    project,
    setOrigin: (url) => {
      execFileSync('git', ['init', '--quiet'], { cwd: root })
      execFileSync('git', ['remote', 'add', 'origin', url], { cwd: root })
    },
    remove: () => rmSync(root, { recursive: true, force: true }),
  }
}

/** A project's `package.json`, holding its name and the fields given. */
export const createPackageJsonFixture = (fields: Record<string, unknown> = {}): string =>
  `${JSON.stringify({ name: '@acme/tool', ...fields }, null, 2)}\n`

/**
 * A `pnpm-lock.yaml` as pnpm 12 writes it: a first document for pnpm's own entries, then the
 * project's, each key `<name>@<version>` resolved from the registry, and each tarball given
 * resolved from a URL, which the registry has no publication time for.
 */
export const createLockfileFixture = ({
  pnpmEntries = [],
  entries = [],
  tarballs = [],
}: {
  pnpmEntries?: Array<string>
  entries?: Array<string>
  tarballs?: Array<string>
}): string => {
  const fromRegistry = (key: string) =>
    `\n  '${key}':\n    resolution: {integrity: sha512-fixture}\n`
  const fromTarball = (key: string) =>
    `\n  '${key}':\n    resolution: {tarball: https://example.com/${key}.tgz}\n`
  // pnpm leaves `packages` out of a document that holds none
  const createDocument = (packages: Array<string>) =>
    `---\nlockfileVersion: '9.0'\n${packages.length > 0 ? `\npackages:\n${packages.join('')}` : ''}`

  return [
    createDocument(pnpmEntries.map(fromRegistry)),
    createDocument([...entries.map(fromRegistry), ...tarballs.map(fromTarball)]),
  ].join('\n')
}

/** The `renovate.jsonc` the setup writes, extending the preset at the release given. */
export const createRenovateConfigurationFixture = (release: string): string =>
  `{\n  "$schema": "https://docs.renovatebot.com/renovate-schema.json",\n  "extends": ["github>theodrosyimer/renovate-config#v${release}"],\n}\n`
