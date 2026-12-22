/**
 * The command line's words: its command, the options it takes and the faults it answers, made by
 * `@thyi/command-line`'s `defineCommandLine`. The CLI (`src/cli.ts`) reads them from here, and the
 * contract records them, so the contract reference and the program cannot say different things. It
 * leaves me nothing to do by hand.
 */
import { defineCommandLine } from '@thyi/command-line'

export const COMMAND_LINE = {
  ...defineCommandLine({
    program: 'renovate-config',
    options: {
      'allow-destructive': {
        value: 'path',
        repeated: true,
        description:
          'Once per path a `destructive-action` error named: lets the setup remove it, on my word.',
      },
    },
    commands: {
      'project setup': {
        options: ['allow-destructive'],
        writes: 'project-files',
        description:
          "Sets the project up, from its root, whatever state it is in. Writes `renovate.jsonc` extending the preset at this command's own release; a project that already extends the preset at an older release, or at no exact one, is raised to it in the file it uses, everything else in that file unchanged, and a later release stays; in a pnpm project, aligns `pnpm-workspace.yaml` on the release age settings, but keeps its current `minimumReleaseAge` while a `pnpm-lock.yaml` entry is younger than the new one, which pnpm would refuse on every install, naming those entries and the time from which a run raises it. Removes Dependabot's version-update file, whose updates Renovate makes, once `--allow-destructive` names it. On the project's GitHub repository (its `origin`), turns off Dependabot's security updates and closes the pull requests Dependabot opened, each with a comment, deleting its branch. A refusal changes nothing, in the project or on GitHub. Answers `{ written, removed, releaseAge, gitHub }`; nothing is left to do by hand.",
      },
    },
    faults: {
      'configuration-not-extending': {
        problem: 'The project has a Renovate configuration that does not extend the preset.',
        fix: 'assess it against the preset, add the preset to its extends by hand, then run the setup again',
      },
      'destructive-action': {
        problem:
          "The setup would remove Dependabot's version-update file, which it did not write: it changes nothing.",
        fix: 'the same command with --allow-destructive <path>, once per path the error names, on my yes',
      },
    },
  }),
  run: 'pnpm dlx @thyi/renovate-config project setup',
} as const
