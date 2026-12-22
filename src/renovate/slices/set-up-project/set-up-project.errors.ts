/** What `renovate-config project setup` refuses, each with its code, its problem and its fix. */
import { COMMAND_LINE } from '#/renovate/contracts/command-line'
import { PRESET } from '#/renovate/contracts/preset'

export class ExistingRenovateConfigurationError {
  readonly _tag = 'ExistingRenovateConfigurationError'
  readonly code = 'configuration-not-extending'
  readonly problem: string
  readonly fix = `assess it against the preset, add github>${PRESET.repository}#v<release> to its extends by hand, then run the setup again`
  readonly paths: ReadonlyArray<string>

  constructor(path: string) {
    this.problem = `${path} holds a Renovate configuration that does not extend the preset`
    this.paths = [path]
  }
}

/** The setup would remove files the project wrote: I allow each by its path. */
export class DestructiveSetupError {
  readonly _tag = 'DestructiveSetupError'
  readonly code = 'destructive-action'
  readonly problem: string
  readonly fix: string
  readonly paths: ReadonlyArray<string>

  /**
   * @param paths - The files refused.
   * @param all - Every file the setup would remove, the ones allowed among them: the fix is the
   *   whole command.
   */
  constructor(paths: ReadonlyArray<string>, all: ReadonlyArray<string>) {
    this.problem = `the setup would remove ${paths.join(' and ')}, which it did not write`
    this.fix = [COMMAND_LINE.run, ...all.map((path) => `--allow-destructive ${path}`)].join(' ')
    this.paths = paths
  }
}
