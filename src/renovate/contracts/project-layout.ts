/**
 * Where the setup reads and writes in a project, each path from the project's root. The command
 * reads them from here, and the contract records them, so the contract reference and the program
 * cannot say different things.
 */
export const PROJECT_LAYOUT = {
  renovateConfiguration: {
    path: 'renovate.jsonc',
    description:
      "The Renovate configuration the setup writes when the project has none: it extends the preset at the setup command's own release.",
  },
  renovateConfigurationFiles: {
    paths: [
      'renovate.json',
      'renovate.jsonc',
      'renovate.json5',
      '.github/renovate.json',
      '.github/renovate.jsonc',
      '.github/renovate.json5',
      '.gitlab/renovate.json',
      '.gitlab/renovate.jsonc',
      '.gitlab/renovate.json5',
      '.renovaterc',
      '.renovaterc.json',
      '.renovaterc.jsonc',
      '.renovaterc.json5',
    ],
    description:
      "Every file Renovate reads its configuration from, besides package.json's `renovate` key (renovate 45.16.3, `lib/config/app-strings.ts`): one that does not extend the preset makes the setup refuse; in one that extends an older release, the setup raises that release and changes nothing else.",
  },
  packageJson: {
    path: 'package.json',
    description:
      'Its `renovate` key is a Renovate configuration too; its `packageManager` names pnpm in a pnpm project.',
  },
  workspace: {
    path: 'pnpm-workspace.yaml',
    description:
      "In a pnpm project, the setup sets `minimumReleaseAge: 4320`, three days as Renovate's npm cooldown, and adds `@thyi/*`, `@types/node` and `typescript` to `minimumReleaseAgeExclude`, the settings I use everywhere; other excluded packages stay (docs/consumer-setup.md, part 4). The age is raised only when no lockfile entry outside the exclusions is younger than three days. It sets `minimumReleaseAgeExcludePrune: true`, so `pnpm add`, `update` and `remove` drop each excluded version the lockfile no longer resolves, such as one a security fix added.",
  },
  lockfile: {
    path: 'pnpm-lock.yaml',
    description:
      'A project that holds it is a pnpm project. Before raising the release age, the setup reads the registry entries of each of its documents, and their publication times through `pnpm view`, from the registry the project installs from.',
  },
  dependabotConfiguration: {
    paths: ['.github/dependabot.yml', '.github/dependabot.yaml'],
    description:
      "Dependabot's version updates, which duplicate Renovate's: the setup removes the file, once I allow it with `--allow-destructive`.",
  },
} as const

export const RENOVATE_CONFIGURATION_PATH = PROJECT_LAYOUT.renovateConfiguration.path
export const RENOVATE_CONFIGURATION_PATHS = PROJECT_LAYOUT.renovateConfigurationFiles.paths
export const PACKAGE_JSON_PATH = PROJECT_LAYOUT.packageJson.path
export const WORKSPACE_PATH = PROJECT_LAYOUT.workspace.path
export const LOCKFILE_PATH = PROJECT_LAYOUT.lockfile.path
export const DEPENDABOT_CONFIGURATION_PATHS = PROJECT_LAYOUT.dependabotConfiguration.paths
