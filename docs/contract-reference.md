<!-- Generated from src/architecture/public-contract.schema.json. Do not edit: change the contract, record it, and the pre-commit hook writes this page again. -->

# Contract reference of `@thyi/renovate-config`

What `@thyi/renovate-config`'s contract makes possible, and nothing else: this page is generated from its recorded contract.

## Command line

- **program**: renovate-config
- **run**: pnpm dlx @thyi/renovate-config setup
- **commands**:
  - **setup**:
    - **arguments**: (none)
    - **description**: Sets the project up, once, from its root. Writes `renovate.jsonc` extending the preset at this command's own release, unless the project already extends the preset; in a pnpm project, aligns `pnpm-workspace.yaml` on the release age settings, but keeps its current `minimumReleaseAge` while a `pnpm-lock.yaml` entry is younger than the new one, which pnpm would refuse on every install, naming those entries and the time from which a run raises it. Removes Dependabot's version-update file, whose updates Renovate makes. On the project's GitHub repository (its `origin`), turns off Dependabot's security updates and closes the pull requests Dependabot opened, each with a comment, deleting its branch. Refused, writing and removing nothing, when the project has a Renovate configuration that does not extend the preset. Prints what it did; nothing is left to do by hand.
- **output**: What the command did, one line each, on standard output, a release age it kept followed by each young lockfile entry and its publication time; a refusal on standard error.
- **exitCodes**:
  - **0**: The project is set up, or already was.
  - **1**: The setup was refused: the project has a Renovate configuration that does not extend the preset.
  - **2**: A usage error: no command, an unknown one, or an option or argument the command does not take.

## Preset

- **repository**: theodrosyimer/renovate-config
- **description**: The GitHub repository a project extends the preset from, as `github>theodrosyimer/renovate-config#v<release>`: never `local>`, which Renovate never updates.

## Project layout

- **renovateConfiguration**:
  - **path**: renovate.jsonc
  - **description**: The Renovate configuration the setup writes when the project has none: it extends the preset at the setup command's own release.
- **renovateConfigurationFiles**:
  - **paths**: `renovate.json`, `renovate.jsonc`, `renovate.json5`, `.github/renovate.json`, `.github/renovate.jsonc`, `.github/renovate.json5`, `.gitlab/renovate.json`, `.gitlab/renovate.jsonc`, `.gitlab/renovate.json5`, `.renovaterc`, `.renovaterc.json`, `.renovaterc.jsonc`, `.renovaterc.json5`
  - **description**: Every file Renovate reads its configuration from, besides package.json's `renovate` key (renovate 45.16.3, `lib/config/app-strings.ts`): one that does not extend the preset makes the setup refuse.
- **packageJson**:
  - **path**: package.json
  - **description**: Its `renovate` key is a Renovate configuration too; its `packageManager` names pnpm in a pnpm project.
- **workspace**:
  - **path**: pnpm-workspace.yaml
  - **description**: In a pnpm project, the setup sets `minimumReleaseAge: 4320`, three days as Renovate's npm cooldown, and adds `@thyi/*`, `@types/node` and `typescript` to `minimumReleaseAgeExclude`, the settings the owner uses everywhere; other excluded packages stay (docs/consumer-setup.md, part 4). The age is raised only when no lockfile entry outside the exclusions is younger than three days. It sets `minimumReleaseAgeExcludePrune: true`, so `pnpm add`, `update` and `remove` drop each excluded version the lockfile no longer resolves, such as one a security fix added.
- **lockfile**:
  - **path**: pnpm-lock.yaml
  - **description**: A project that holds it is a pnpm project. Before raising the release age, the setup reads the registry entries of each of its documents, and their publication times through `pnpm view`, from the registry the project installs from.
- **dependabotConfiguration**:
  - **paths**: `.github/dependabot.yml`, `.github/dependabot.yaml`
  - **description**: Dependabot's version updates, which duplicate Renovate's: the setup removes the file.
