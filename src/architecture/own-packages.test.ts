/**
 * The preset's own packages rule names each `@thyi/…` package this repository installs, directly or
 * through another: one left out waits for the release age and the weekly schedule in every project,
 * as anyone else's package does. note-copies, which nothing here installs, joins by hand.
 */
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { expect, it } from 'vitest'
import { z } from 'zod'

const ROOT = resolve(import.meta.dirname, '../..')

const presetSchema = z.object({
  packageRules: z.array(
    z.object({
      groupName: z.string().optional(),
      matchPackageNames: z.array(z.string()).optional(),
    }),
  ),
})

it('names every package of mine the lock file holds', () => {
  const lockFile = readFileSync(join(ROOT, 'pnpm-lock.yaml'), 'utf8')
  const { packageRules } = presetSchema.parse(
    JSON.parse(readFileSync(join(ROOT, 'default.json'), 'utf8')),
  )
  const listed = packageRules.find(({ groupName }) => groupName === 'thyi packages')
  const installed = [...new Set(lockFile.match(/@thyi\/[a-z-]+/g))]

  expect(installed).not.toEqual([])
  expect(installed.filter((name) => listed?.matchPackageNames?.includes(name) !== true)).toEqual([])
})
