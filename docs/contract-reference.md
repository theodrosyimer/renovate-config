<!-- Generated from src/architecture/public-contract.schema.json. Do not edit: change the contract, record it, and the pre-commit hook writes this page again. -->

# Contract reference of `@thyi/renovate-config`

What `@thyi/renovate-config`'s contract makes possible, and nothing else: this page is generated from its recorded contract.

## Command line

- **program**: renovate-config
- **options**:
  - **text**:
    - **description**: Prints the answer for a person, in place of the JSON.
  - **allow-destructive**:
    - **value**: path
    - **repeated**: true
    - **description**: Once per path a `destructive-action` error named: lets the setup remove it, on my word.
- **commands**:
  - **project setup**:
    - **options**: `allow-destructive`, `text`
    - **writes**: project-files
    - **description**: Sets the project up, from its root, whatever state it is in. Writes `renovate.jsonc` extending the preset at this command's own release; a project that already extends the preset at an older release, or at no exact one, is raised to it in the file it uses, everything else in that file unchanged, and a later release stays; in a pnpm project, aligns `pnpm-workspace.yaml` on the release age settings, but keeps its current `minimumReleaseAge` while a `pnpm-lock.yaml` entry is younger than the new one, which pnpm would refuse on every install, naming those entries and the time from which a run raises it. Removes Dependabot's version-update file, whose updates Renovate makes, once `--allow-destructive` names it. On the project's GitHub repository (its `origin`), turns off Dependabot's security updates and closes the pull requests Dependabot opened, each with a comment, deleting its branch. A refusal changes nothing, in the project or on GitHub. Answers `{ written, removed, releaseAge, gitHub }`; nothing is left to do by hand.
    - **usage**: renovate-config project setup [--allow-destructive &lt;path&gt;]... [--text]
- **faults**:
  - **configuration-not-extending**:
    - **problem**: The project has a Renovate configuration that does not extend the preset.
    - **fix**: assess it against the preset, add the preset to its extends by hand, then run the setup again
  - **destructive-action**:
    - **problem**: The setup would remove Dependabot's version-update file, which it did not write: it changes nothing.
    - **fix**: the same command with --allow-destructive &lt;path&gt;, once per path the error names, on my yes
  - **usage**:
    - **problem**: No command, an unknown one, an option or a word the command does not take, or one it needs and was not given.
    - **fix**: the usage the error names, that of the command, or of every command when none was read
  - **unexpected**:
    - **problem**: The command stopped on an error it does not handle: a bug, or a machine at fault.
    - **see**: standard error, which holds where it stopped
- **output**: The answer, one line of JSON on standard output: the value of the command, or `{ "error": { "code", "problem", "fix" } }`. With `--text`, the same for a person.
- **exitCodes**:
  - **0**: The command did what it says.
  - **1**: It refused, found what it looks for, or was stopped by one of its steps.
  - **2**: The error `usage`: the words of the call could not be read.
- **run**: pnpm dlx @thyi/renovate-config project setup

## Preset

- **repository**: theodrosyimer/renovate-config
- **description**: The GitHub repository a project extends the preset from, as `github>theodrosyimer/renovate-config#v<release>`: never `local>`, which Renovate never updates.

## Project layout

- **renovateConfiguration**:
  - **path**: renovate.jsonc
  - **description**: The Renovate configuration the setup writes when the project has none: it extends the preset at the setup command's own release.
- **renovateConfigurationFiles**:
  - **paths**: `renovate.json`, `renovate.jsonc`, `renovate.json5`, `.github/renovate.json`, `.github/renovate.jsonc`, `.github/renovate.json5`, `.gitlab/renovate.json`, `.gitlab/renovate.jsonc`, `.gitlab/renovate.json5`, `.renovaterc`, `.renovaterc.json`, `.renovaterc.jsonc`, `.renovaterc.json5`
  - **description**: Every file Renovate reads its configuration from, besides package.json's `renovate` key (renovate 45.16.3, `lib/config/app-strings.ts`): one that does not extend the preset makes the setup refuse; in one that extends an older release, the setup raises that release and changes nothing else.
- **packageJson**:
  - **path**: package.json
  - **description**: Its `renovate` key is a Renovate configuration too; its `packageManager` names pnpm in a pnpm project.
- **workspace**:
  - **path**: pnpm-workspace.yaml
  - **description**: In a pnpm project, the setup sets `minimumReleaseAge: 4320`, three days as Renovate's npm cooldown, and adds `@thyi/*`, `@types/node` and `typescript` to `minimumReleaseAgeExclude`, the settings I use everywhere; other excluded packages stay (docs/consumer-setup.md, part 4). The age is raised only when no lockfile entry outside the exclusions is younger than three days. It sets `minimumReleaseAgeExcludePrune: true`, so `pnpm add`, `update` and `remove` drop each excluded version the lockfile no longer resolves, such as one a security fix added.
- **lockfile**:
  - **path**: pnpm-lock.yaml
  - **description**: A project that holds it is a pnpm project. Before raising the release age, the setup reads the registry entries of each of its documents, and their publication times through `pnpm view`, from the registry the project installs from.
- **dependabotConfiguration**:
  - **paths**: `.github/dependabot.yml`, `.github/dependabot.yaml`
  - **description**: Dependabot's version updates, which duplicate Renovate's: the setup removes the file, once I allow it with `--allow-destructive`.
