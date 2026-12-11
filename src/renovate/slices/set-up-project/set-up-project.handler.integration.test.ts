/**
 * The scenarios of renovate-config/renovate/set-up-project (src/renovate/prd.json), each Given
 * written as files in a scratch project, its When run through the handler with the real disk and a
 * fake of the GitHub repository.
 */
import { afterEach, describe, expect, it } from "vitest";

import { GitHubFake } from "#/renovate/infrastructure/github/github.fake";
import {
  createPackageJsonFixture,
  createRenovateConfigurationFixture,
  createScratchProjectFixture,
  type ScratchProject,
} from "#/renovate/infrastructure/project/scratch-project.fixture";
import { ExistingRenovateConfigurationError } from "#/renovate/slices/set-up-project/set-up-project.errors";
import {
  DEPENDABOT_CLOSING_COMMENT,
  SetUpProjectHandler,
} from "#/renovate/slices/set-up-project/set-up-project.handler";

const RELEASE = "1.0.1";

const DEPENDABOT_CONFIGURATION = "version: 2\nupdates: []\n";

const scratches: ScratchProject[] = [];

const setUp = (files: Record<string, string>, gitHub = new GitHubFake()) => {
  const scratch = createScratchProjectFixture(files);
  scratches.push(scratch);
  const answer = new SetUpProjectHandler(scratch.project, gitHub).execute({
    presetRelease: RELEASE,
  });
  return {
    answer,
    renovateConfiguration: scratch.project.readText("renovate.jsonc"),
    workspace: scratch.project.readText("pnpm-workspace.yaml"),
  };
};

const createGitHubFixture = (
  repository: string,
  dependabotPullRequests: number[] = [],
): GitHubFake => {
  const gitHub = new GitHubFake();
  gitHub.repository = repository;
  gitHub.dependabotPullRequests = dependabotPullRequests;
  return gitHub;
};

afterEach(() => {
  for (const scratch of scratches.splice(0)) scratch.remove();
});

describe("renovate-config/renovate/set-up-project", () => {
  describe("Scenario: The owner sets up a pnpm workspace with no Renovate configuration", () => {
    it("writes renovate.jsonc extending the preset at its own release, and aligns pnpm-workspace.yaml on the release age settings, keeping the rest", () => {
      const { answer, renovateConfiguration, workspace } = setUp({
        "package.json": createPackageJsonFixture(),
        "pnpm-workspace.yaml": "# the apps\npackages:\n  - apps/*\n",
      });

      expect({ answer, renovateConfiguration, workspace }).toEqual({
        answer: {
          _tag: "SetUp",
          written: ["renovate.jsonc", "pnpm-workspace.yaml"],
          removed: [],
          gitHub: { _tag: "NoGitHubRepository" },
        },
        renovateConfiguration: createRenovateConfigurationFixture(RELEASE),
        workspace:
          '# the apps\npackages:\n  - apps/*\nminimumReleaseAge: 4320\nminimumReleaseAgeExclude:\n  - "@thyi/*"\n  - "@types/node"\n  - typescript\n',
      });
    });
  });

  describe("Scenario: A pnpm project with no pnpm-workspace.yaml", () => {
    it("writes pnpm-workspace.yaml holding the release age settings", () => {
      const { workspace } = setUp({
        "package.json": createPackageJsonFixture(),
        "pnpm-lock.yaml": "lockfileVersion: '9.0'\n",
      });

      expect(workspace).toBe(
        'minimumReleaseAge: 4320\nminimumReleaseAgeExclude:\n  - "@thyi/*"\n  - "@types/node"\n  - typescript\n',
      );
    });
  });

  describe("Scenario: The owner sets up a project that is not a pnpm project", () => {
    it("writes renovate.jsonc alone", () => {
      const { answer, workspace } = setUp({
        "package.json": createPackageJsonFixture(),
        "package-lock.json": "{}\n",
      });

      expect({ answer, workspace }).toEqual({
        answer: {
          _tag: "SetUp",
          written: ["renovate.jsonc"],
          removed: [],
          gitHub: { _tag: "NoGitHubRepository" },
        },
        workspace: undefined,
      });
    });
  });

  describe("Scenario: A workspace with other release age settings is aligned", () => {
    it("sets minimumReleaseAge to 4320, and adds @thyi/*, @types/node and typescript after the packages it excludes", () => {
      const { workspace } = setUp({
        "package.json": createPackageJsonFixture({ packageManager: "pnpm@12.11.2" }),
        "pnpm-workspace.yaml": "minimumReleaseAge: 60\nminimumReleaseAgeExclude:\n  - foo\n",
      });

      expect(workspace).toBe(
        'minimumReleaseAge: 4320\nminimumReleaseAgeExclude:\n  - foo\n  - "@thyi/*"\n  - "@types/node"\n  - typescript\n',
      );
    });
  });

  describe("Scenario: A project that already extends the preset", () => {
    it("writes nothing, leaving the release it extends for Renovate to update", () => {
      const workspace =
        'minimumReleaseAge: 4320\nminimumReleaseAgeExclude:\n  - "@thyi/*"\n  - "@types/node"\n  - typescript\n';
      const result = setUp({
        "package.json": createPackageJsonFixture(),
        "renovate.jsonc": createRenovateConfigurationFixture("1.0.0"),
        "pnpm-workspace.yaml": workspace,
      });

      expect(result).toEqual({
        answer: {
          _tag: "SetUp",
          written: [],
          removed: [],
          gitHub: { _tag: "NoGitHubRepository" },
        },
        renovateConfiguration: createRenovateConfigurationFixture("1.0.0"),
        workspace,
      });
    });
  });

  describe("Scenario: A project with its own Renovate configuration", () => {
    it("refuses with ExistingRenovateConfigurationError, naming renovate.json, and changes nothing, on the disk or on GitHub", () => {
      const gitHub = createGitHubFixture("acme/tool", [3]);
      const { answer, renovateConfiguration, workspace } = setUp(
        {
          "package.json": createPackageJsonFixture(),
          "pnpm-lock.yaml": "lockfileVersion: '9.0'\n",
          "renovate.json": '{ "extends": ["config:recommended"] }\n',
          ".github/dependabot.yml": DEPENDABOT_CONFIGURATION,
        },
        gitHub,
      );

      expect({
        answer,
        renovateConfiguration,
        workspace,
        dependabotConfiguration: scratches.at(-1)?.project.readText(".github/dependabot.yml"),
        turnedOff: gitHub.securityUpdatesTurnedOff,
        closed: gitHub.closedPullRequests,
      }).toStrictEqual({
        answer: { _tag: "Refused", error: new ExistingRenovateConfigurationError("renovate.json") },
        renovateConfiguration: undefined,
        workspace: undefined,
        dependabotConfiguration: DEPENDABOT_CONFIGURATION,
        turnedOff: [],
        closed: [],
      });
    });
  });

  describe("Scenario: A Renovate configuration in package.json", () => {
    it("refuses with ExistingRenovateConfigurationError, naming package.json", () => {
      const { answer } = setUp({
        "package.json": createPackageJsonFixture({ renovate: { extends: ["config:recommended"] } }),
      });

      expect(answer).toStrictEqual({
        _tag: "Refused",
        error: new ExistingRenovateConfigurationError("package.json"),
      });
    });
  });

  describe("Scenario: The project's GitHub repository has Dependabot pull requests", () => {
    it("turns off Dependabot's security updates and closes each of its pull requests with the comment", () => {
      const gitHub = createGitHubFixture("acme/tool", [3, 4]);
      const { answer } = setUp({ "package.json": createPackageJsonFixture() }, gitHub);

      expect({
        answer,
        turnedOff: gitHub.securityUpdatesTurnedOff,
        closed: gitHub.closedPullRequests,
      }).toEqual({
        answer: {
          _tag: "SetUp",
          written: ["renovate.jsonc"],
          removed: [],
          gitHub: { _tag: "GitHubConfigured", repository: "acme/tool", closedPullRequests: [3, 4] },
        },
        turnedOff: ["acme/tool"],
        closed: [
          { repository: "acme/tool", number: 3, comment: DEPENDABOT_CLOSING_COMMENT },
          { repository: "acme/tool", number: 4, comment: DEPENDABOT_CLOSING_COMMENT },
        ],
      });
    });
  });

  describe("Scenario: A Dependabot version-update file", () => {
    it("removes .github/dependabot.yml, whose updates Renovate makes", () => {
      const { answer } = setUp(
        {
          "package.json": createPackageJsonFixture(),
          ".github/dependabot.yml": DEPENDABOT_CONFIGURATION,
        },
        createGitHubFixture("acme/tool"),
      );

      expect({
        answer,
        dependabotConfiguration: scratches.at(-1)?.project.readText(".github/dependabot.yml"),
      }).toEqual({
        answer: {
          _tag: "SetUp",
          written: ["renovate.jsonc"],
          removed: [".github/dependabot.yml"],
          gitHub: { _tag: "GitHubConfigured", repository: "acme/tool", closedPullRequests: [] },
        },
        dependabotConfiguration: undefined,
      });
    });
  });

  describe("Scenario: A project with no GitHub repository", () => {
    it("writes the files, and answers that no GitHub repository was found, so nothing on GitHub changed", () => {
      const gitHub = new GitHubFake();
      const { answer } = setUp({ "package.json": createPackageJsonFixture() }, gitHub);

      expect({ answer, turnedOff: gitHub.securityUpdatesTurnedOff }).toEqual({
        answer: {
          _tag: "SetUp",
          written: ["renovate.jsonc"],
          removed: [],
          gitHub: { _tag: "NoGitHubRepository" },
        },
        turnedOff: [],
      });
    });
  });
});
