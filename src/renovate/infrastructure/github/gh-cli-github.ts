/**
 * The project's GitHub repository through git and the GitHub CLI, `gh`, run with the owner's own
 * credentials. A `gh` call that fails throws: it is no answer of the setup, and the setup can be
 * run again, since every step it takes is one it can repeat.
 */
import { execFileSync } from "node:child_process";

import { z } from "zod";

import type { GitHubPort } from "#/renovate/slices/set-up-project/github.port";

/** `origin`'s URL on github.com, in its SSH, scp-like or HTTPS form: the owner, then the name. */
const GITHUB_URL =
  /^(?:git@github\.com:|ssh:\/\/git@github\.com\/|https:\/\/github\.com\/)([^/]+)\/([^/]+?)(?:\.git)?\/?$/;

const pullRequestNumbersSchema = z.array(z.coerce.number().int().positive());

export class GhCliGitHub implements GitHubPort {
  readonly root: string;

  constructor(root: string) {
    this.root = root;
  }

  findRepository(): string | undefined {
    const url = this.readOrigin();
    const match = url === undefined ? null : GITHUB_URL.exec(url);
    if (match === null) return undefined;
    const [, owner, name] = match;
    return `${owner}/${name}`;
  }

  turnOffSecurityUpdates(repository: string): void {
    execFileSync("gh", ["api", "-X", "DELETE", `repos/${repository}/automated-security-fixes`], {
      stdio: "pipe",
    });
  }

  listDependabotPullRequests(repository: string): number[] {
    const numbers = execFileSync(
      "gh",
      [
        "pr",
        "list",
        "--repo",
        repository,
        "--author",
        "app/dependabot",
        "--state",
        "open",
        "--json",
        "number",
        "--jq",
        ".[].number",
      ],
      { encoding: "utf8", stdio: "pipe" },
    );
    return pullRequestNumbersSchema.parse(numbers.split("\n").filter((line) => line.length > 0));
  }

  closePullRequest(repository: string, number: number, comment: string): void {
    execFileSync(
      "gh",
      [
        "pr",
        "close",
        String(number),
        "--repo",
        repository,
        "--delete-branch",
        "--comment",
        comment,
      ],
      { stdio: "pipe" },
    );
  }

  /** `origin`'s URL; none in a folder that is no git repository, or whose git has no `origin`. */
  readOrigin(): string | undefined {
    try {
      return execFileSync("git", ["remote", "get-url", "origin"], {
        cwd: this.root,
        encoding: "utf8",
        stdio: "pipe",
      }).trim();
    } catch {
      return undefined;
    }
  }
}
