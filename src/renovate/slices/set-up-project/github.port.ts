/** The project's GitHub repository, as the setup changes it: `repository` is `<owner>/<name>`. */
export interface GitHubPort {
  /** The GitHub repository the project's git `origin` names, none when it names no GitHub repository. */
  findRepository: () => string | undefined
  /** Turns off Dependabot's security updates; its vulnerability alerts stay on, which Renovate reads. */
  turnOffSecurityUpdates: (repository: string) => void
  /** The numbers of the open pull requests Dependabot opened. */
  listDependabotPullRequests: (repository: string) => Array<number>
  /** Closes a pull request with a comment, and deletes its branch. */
  closePullRequest: (repository: string, number: number, comment: string) => void
}
