/**
 * Where the setup reads and writes in a project, each path from the project's root. The command
 * reads them from here, and the contract records them, so the contract reference and the program
 * cannot say different things.
 */
export const PROJECT_LAYOUT = {
  renovateConfiguration: {
    path: "renovate.jsonc",
    description:
      "The Renovate configuration the setup writes when the project has none: it extends the preset at the setup command's own release.",
  },
  renovateConfigurationFiles: {
    paths: [
      "renovate.json",
      "renovate.jsonc",
      "renovate.json5",
      ".github/renovate.json",
      ".github/renovate.jsonc",
      ".github/renovate.json5",
      ".gitlab/renovate.json",
      ".gitlab/renovate.jsonc",
      ".gitlab/renovate.json5",
      ".renovaterc",
      ".renovaterc.json",
      ".renovaterc.jsonc",
      ".renovaterc.json5",
    ],
    description:
      "Every file Renovate reads its configuration from, besides package.json's `renovate` key (renovate 45.16.3, `lib/config/app-strings.ts`): one that does not extend the preset makes the setup refuse.",
  },
  packageJson: {
    path: "package.json",
    description:
      "Its `renovate` key is a Renovate configuration too; its `packageManager` names pnpm in a pnpm project.",
  },
  workspace: {
    path: "pnpm-workspace.yaml",
    description:
      "In a pnpm project, the setup adds `minimumReleaseAge: 1440` when it is absent, and `@thyi/*` to `minimumReleaseAgeExclude`, so pnpm installs the owner's packages the day they are published (docs/consumer-setup.md, part 4).",
  },
  lockfile: {
    path: "pnpm-lock.yaml",
    description: "A project that holds it is a pnpm project.",
  },
  dependabotConfiguration: {
    paths: [".github/dependabot.yml", ".github/dependabot.yaml"],
    description:
      "Dependabot's version updates, which duplicate Renovate's: the setup names the file, and keeps it for the owner to assess.",
  },
} as const;

export const RENOVATE_CONFIGURATION_PATH = PROJECT_LAYOUT.renovateConfiguration.path;
export const RENOVATE_CONFIGURATION_PATHS = PROJECT_LAYOUT.renovateConfigurationFiles.paths;
export const PACKAGE_JSON_PATH = PROJECT_LAYOUT.packageJson.path;
export const WORKSPACE_PATH = PROJECT_LAYOUT.workspace.path;
export const LOCKFILE_PATH = PROJECT_LAYOUT.lockfile.path;
export const DEPENDABOT_CONFIGURATION_PATHS = PROJECT_LAYOUT.dependabotConfiguration.paths;
