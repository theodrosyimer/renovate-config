/**
 * The command line's words: its command, its output, its exit codes, and what the owner does by
 * hand after `renovate-config setup`. The CLI (`src/cli.ts`) reads them from here, and the contract
 * records them, so the contract reference and the program cannot say different things.
 */
export const COMMAND_LINE = {
  program: "renovate-config",
  run: "pnpm dlx @thyi/renovate-config setup",
  commands: {
    setup: {
      arguments: "",
      description:
        "Sets the project up, once, from its root. Writes `renovate.jsonc` extending the preset at this command's own release, unless the project already extends the preset; in a pnpm project, adds the release age settings `pnpm-workspace.yaml` needs. Removes Dependabot's version-update file, whose updates Renovate makes. On the project's GitHub repository (its `origin`), turns off Dependabot's security updates and closes the pull requests Dependabot opened, each with a comment, deleting its branch. Refused, writing and removing nothing, when the project has a Renovate configuration that does not extend the preset. Prints what it did, then what the owner does by hand (`byHand`).",
    },
  },
  output:
    "What the command did, one line each, then the steps by hand, on standard output; a refusal on standard error.",
  exitCodes: {
    "0": "The project is set up, or already was.",
    "1": "The setup was refused: the project has a Renovate configuration that does not extend the preset.",
    "2": "A usage error: no command, an unknown one, or an option or argument the command does not take.",
  },
  byHand: {
    installApp:
      "Install the Mend Renovate app on the repository (github.com/apps/renovate, Configure).",
    requireChecks:
      "Mark the CI jobs that test the project (lint and tests) as required status checks on the default branch: automerge waits for them.",
    requireUpToDate:
      "Require branches to be up to date before merging on the default branch: the preset keeps every Renovate branch up to date.",
  },
} as const;
