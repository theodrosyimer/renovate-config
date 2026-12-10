/**
 * A project in a scratch folder, its files given by path: what a scenario's Given holds. Each test
 * makes its own and removes it.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { NodeProject } from "#/renovate/infrastructure/project/node-project";

export type ScratchProject = {
  root: string;
  project: NodeProject;
  /** Makes the folder a git repository whose `origin` is the URL given. */
  setOrigin(url: string): void;
  remove(): void;
};

export const createScratchProjectFixture = (files: Record<string, string>): ScratchProject => {
  const root = mkdtempSync(join(tmpdir(), "renovate-config-"));
  const project = new NodeProject(root);
  for (const [path, text] of Object.entries(files)) project.writeText(path, text);
  return {
    root,
    project,
    setOrigin: (url) => {
      execFileSync("git", ["init", "--quiet"], { cwd: root });
      execFileSync("git", ["remote", "add", "origin", url], { cwd: root });
    },
    remove: () => rmSync(root, { recursive: true, force: true }),
  };
};

/** A project's `package.json`, holding its name and the fields given. */
export const createPackageJsonFixture = (fields: Record<string, unknown> = {}): string =>
  `${JSON.stringify({ name: "@acme/tool", ...fields }, null, 2)}\n`;

/** The `renovate.jsonc` the setup writes, extending the preset at the release given. */
export const createRenovateConfigurationFixture = (release: string): string =>
  `{\n  "$schema": "https://docs.renovatebot.com/renovate-schema.json",\n  "extends": ["github>theodrosyimer/renovate-config#v${release}"],\n}\n`;
