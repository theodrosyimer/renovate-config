/**
 * Which GitHub repository the adapter finds from a project's git `origin`, with the real git in a
 * scratch project. Its `gh` calls change a real repository, so no test runs them.
 */
import { afterEach, describe, expect, it } from "vitest";

import { GhCliGitHub } from "#/renovate/infrastructure/github/gh-cli-github";
import {
  createScratchProjectFixture,
  type ScratchProject,
} from "#/renovate/infrastructure/project/scratch-project.fixture";

const scratches: ScratchProject[] = [];

const findRepository = (origin: string | undefined): string | undefined => {
  const scratch = createScratchProjectFixture({});
  scratches.push(scratch);
  if (origin !== undefined) scratch.setOrigin(origin);
  return new GhCliGitHub(scratch.root).findRepository();
};

afterEach(() => {
  for (const scratch of scratches.splice(0)) scratch.remove();
});

describe("the GitHub repository a project names", () => {
  it("is found from an origin on github.com, in its scp-like, SSH and HTTPS forms", () => {
    expect([
      findRepository("git@github.com:acme/tool.git"),
      findRepository("ssh://git@github.com/acme/tool.git"),
      findRepository("https://github.com/acme/tool.git"),
      findRepository("https://github.com/acme/tool"),
    ]).toEqual(["acme/tool", "acme/tool", "acme/tool", "acme/tool"]);
  });

  it("is none for an origin elsewhere, or a folder with no origin", () => {
    expect([findRepository("git@gitlab.com:acme/tool.git"), findRepository(undefined)]).toEqual([
      undefined,
      undefined,
    ]);
  });
});
