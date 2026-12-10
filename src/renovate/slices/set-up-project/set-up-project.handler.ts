/**
 * Sets a project up, once, from its root: writes `renovate.jsonc` extending the preset at the
 * given release, unless the project already extends the preset; in a pnpm project, adds the
 * release age settings `pnpm-workspace.yaml` lacks; on the project's GitHub repository, turns off
 * Dependabot's security updates and closes the pull requests Dependabot opened, and names a
 * Dependabot version-update file. A Renovate configuration that does not extend the preset is
 * refused before anything is written: nothing of it is removed before the owner assesses it.
 */
import { z } from "zod";

import type { Executable } from "#/core/executable";
import { getPresetReference, isExtendingPreset } from "#/renovate/contracts/preset";
import {
  DEPENDABOT_CONFIGURATION_PATHS,
  LOCKFILE_PATH,
  PACKAGE_JSON_PATH,
  RENOVATE_CONFIGURATION_PATH,
  RENOVATE_CONFIGURATION_PATHS,
  WORKSPACE_PATH,
} from "#/renovate/contracts/project-layout";
import type { GitHubPort } from "#/renovate/slices/set-up-project/github.port";
import type { ProjectPort } from "#/renovate/slices/set-up-project/project.port";
import { addReleaseAgeSettings } from "#/renovate/slices/set-up-project/release-age-settings";
import { ExistingRenovateConfigurationError } from "#/renovate/slices/set-up-project/set-up-project.errors";

export type SetUpProjectInput = {
  /** The preset's release the project extends: the setup command's own version. */
  presetRelease: string;
};

export type GitHubOutcome =
  | { _tag: "NoGitHubRepository" }
  | {
      _tag: "GitHubConfigured";
      repository: string;
      closedPullRequests: number[];
      /** The Dependabot version-update file the project holds, kept for the owner to assess. */
      dependabotConfigurationPath: string | undefined;
    };

export type SetUpProjectAnswer =
  | { _tag: "SetUp"; written: string[]; gitHub: GitHubOutcome }
  | { _tag: "Refused"; error: ExistingRenovateConfigurationError };

/** The comment each Dependabot pull request is closed with. */
export const DEPENDABOT_CLOSING_COMMENT =
  "Closed by renovate-config's setup: Dependabot's security updates are off on this repository, and Renovate opens the dependency pull requests, vulnerability fixes included.";

const packageJsonSchema = z.looseObject({
  renovate: z.unknown().optional(),
  packageManager: z.string().optional(),
});

type PackageJson = z.infer<typeof packageJsonSchema>;

type RenovateConfiguration = { path: string; extendsPreset: boolean };

const readPackageJson = (project: ProjectPort): PackageJson | undefined => {
  const text = project.readText(PACKAGE_JSON_PATH);
  if (text === undefined) return undefined;
  return packageJsonSchema.parse(JSON.parse(text));
};

/** The project's Renovate configuration, the first file Renovate would read it from. */
const findRenovateConfiguration = (
  project: ProjectPort,
  packageJson: PackageJson | undefined,
): RenovateConfiguration | undefined => {
  for (const path of RENOVATE_CONFIGURATION_PATHS) {
    const text = project.readText(path);
    if (text !== undefined) return { path, extendsPreset: isExtendingPreset(text) };
  }
  if (packageJson?.renovate === undefined) return undefined;
  return {
    path: PACKAGE_JSON_PATH,
    extendsPreset: isExtendingPreset(JSON.stringify(packageJson.renovate)),
  };
};

const isPnpmProject = (project: ProjectPort, packageJson: PackageJson | undefined): boolean =>
  project.readText(LOCKFILE_PATH) !== undefined ||
  project.readText(WORKSPACE_PATH) !== undefined ||
  packageJson?.packageManager?.startsWith("pnpm@") === true;

/** The Renovate configuration the setup writes: the preset at one exact release, nothing else. */
const createRenovateConfiguration = (presetRelease: string): string =>
  `{\n  "$schema": "https://docs.renovatebot.com/renovate-schema.json",\n  "extends": ["${getPresetReference(presetRelease)}"],\n}\n`;

export class SetUpProjectHandler implements Executable<SetUpProjectInput, SetUpProjectAnswer> {
  readonly project: ProjectPort;
  readonly gitHub: GitHubPort;

  constructor(project: ProjectPort, gitHub: GitHubPort) {
    this.project = project;
    this.gitHub = gitHub;
  }

  execute({ presetRelease }: SetUpProjectInput): SetUpProjectAnswer {
    const packageJson = readPackageJson(this.project);
    const configuration = findRenovateConfiguration(this.project, packageJson);
    if (configuration !== undefined && !configuration.extendsPreset) {
      return { _tag: "Refused", error: new ExistingRenovateConfigurationError(configuration.path) };
    }

    const written: string[] = [];
    if (configuration === undefined) {
      this.project.writeText(
        RENOVATE_CONFIGURATION_PATH,
        createRenovateConfiguration(presetRelease),
      );
      written.push(RENOVATE_CONFIGURATION_PATH);
    }

    if (isPnpmProject(this.project, packageJson)) {
      const { changed, text } = addReleaseAgeSettings(this.project.readText(WORKSPACE_PATH));
      if (changed) {
        this.project.writeText(WORKSPACE_PATH, text);
        written.push(WORKSPACE_PATH);
      }
    }

    return { _tag: "SetUp", written, gitHub: this.configureGitHub() };
  }

  configureGitHub(): GitHubOutcome {
    const repository = this.gitHub.findRepository();
    if (repository === undefined) return { _tag: "NoGitHubRepository" };

    this.gitHub.turnOffSecurityUpdates(repository);
    const closedPullRequests = this.gitHub.listDependabotPullRequests(repository);
    for (const number of closedPullRequests)
      this.gitHub.closePullRequest(repository, number, DEPENDABOT_CLOSING_COMMENT);
    const dependabotConfigurationPath = DEPENDABOT_CONFIGURATION_PATHS.find(
      (path) => this.project.readText(path) !== undefined,
    );

    return {
      _tag: "GitHubConfigured",
      repository,
      closedPullRequests,
      dependabotConfigurationPath,
    };
  }
}
