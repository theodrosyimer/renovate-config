#!/usr/bin/env node
/**
 * The command line, run at the project's root: the folder it runs in is the project. Its command,
 * its output and its exit codes are `COMMAND_LINE` (`renovate/contracts/command-line.ts`), which
 * the contract records: written once, there. The preset release it writes is its own version.
 */
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { z } from "zod";

import { COMMAND_LINE } from "#/renovate/contracts/command-line";
import { GhCliGitHub } from "#/renovate/infrastructure/github/gh-cli-github";
import { NodeProject } from "#/renovate/infrastructure/project/node-project";
import type { GitHubOutcome } from "#/renovate/slices/set-up-project/set-up-project.handler";
import { SetUpProjectHandler } from "#/renovate/slices/set-up-project/set-up-project.handler";

const USAGE = `usage: ${COMMAND_LINE.program} ${Object.keys(COMMAND_LINE.commands).join(" | ")}`;

/** What the command prints, where, and the code it exits with. */
type Outcome = { code: number; lines: string[]; stream: "stdout" | "stderr" };

const USAGE_ERROR = { code: 2, lines: [USAGE], stream: "stderr" } as const satisfies Outcome;

/** This package's own version: `src/cli.ts` and `dist/cli.js` both sit one folder below its package.json. */
const ownPackageSchema = z.object({ version: z.string().regex(/^\d+\.\d+\.\d+$/) });

const readOwnRelease = (): string =>
  ownPackageSchema.parse(
    JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")),
  ).version;

const describeGitHub = (gitHub: GitHubOutcome): string[] => {
  if (gitHub._tag === "NoGitHubRepository")
    return [
      "no GitHub repository: the project's origin is not on github.com, so nothing changed on GitHub",
    ];
  return [
    `turned off Dependabot's security updates on ${gitHub.repository}`,
    ...gitHub.closedPullRequests.map(
      (number) => `closed Dependabot's pull request #${number}, and deleted its branch`,
    ),
    ...(gitHub.dependabotConfigurationPath === undefined
      ? []
      : [
          `kept ${gitHub.dependabotConfigurationPath}: its version updates duplicate Renovate's; assess it, then remove it`,
        ]),
  ];
};

const { values, positionals } = parseArgs({ allowPositionals: true, strict: false, options: {} });

const run = (): Outcome => {
  const [command, ...extra] = positionals;
  if (command !== "setup" || extra.length > 0 || Object.keys(values).length > 0) return USAGE_ERROR;

  const root = process.cwd();
  const answer = new SetUpProjectHandler(new NodeProject(root), new GhCliGitHub(root)).execute({
    presetRelease: readOwnRelease(),
  });
  if (answer._tag === "Refused")
    return { code: 1, lines: [answer.error.message], stream: "stderr" };

  const written =
    answer.written.length > 0
      ? answer.written.map((path) => `wrote ${path}`)
      : ["wrote nothing: the project already extends the preset"];
  const byHand = Object.values(COMMAND_LINE.byHand).map((step) => `- ${step}`);
  return {
    code: 0,
    lines: [...written, ...describeGitHub(answer.gitHub), "What to do by hand:", ...byHand],
    stream: "stdout",
  };
};

// The exit code is set, never forced with process.exit, so the output is written whole first.
const { code, lines, stream } = run();
process[stream].write(lines.map((line) => `${line}\n`).join(""));
process.exitCode = code;
