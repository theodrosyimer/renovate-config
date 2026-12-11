/**
 * The command line's words: its command, its output and its exit codes. The CLI (`src/cli.ts`)
 * reads them from here, and the contract records them, so the contract reference and the program
 * cannot say different things. It leaves the owner nothing to do by hand.
 */
export const COMMAND_LINE = {
  program: "renovate-config",
  run: "pnpm dlx @thyi/renovate-config setup",
  commands: {
    setup: {
      arguments: "",
      description:
        "Sets the project up, once, from its root. Writes `renovate.jsonc` extending the preset at this command's own release, unless the project already extends the preset; in a pnpm project, aligns `pnpm-workspace.yaml` on the release age settings, but keeps its current `minimumReleaseAge` while a `pnpm-lock.yaml` entry is younger than the new one, which pnpm would refuse on every install, naming those entries and the time from which a run raises it. Removes Dependabot's version-update file, whose updates Renovate makes. On the project's GitHub repository (its `origin`), turns off Dependabot's security updates and closes the pull requests Dependabot opened, each with a comment, deleting its branch. Refused, writing and removing nothing, when the project has a Renovate configuration that does not extend the preset. Prints what it did; nothing is left to do by hand.",
    },
  },
  output:
    "What the command did, one line each, on standard output, a release age it kept followed by each young lockfile entry and its publication time; a refusal on standard error.",
  exitCodes: {
    "0": "The project is set up, or already was.",
    "1": "The setup was refused: the project has a Renovate configuration that does not extend the preset.",
    "2": "A usage error: no command, an unknown one, or an option or argument the command does not take.",
  },
} as const;
