/** The GitHub repository as a test sets it and reads it back: public fields only. */
import type { GitHubPort } from '#/renovate/slices/set-up-project/github.port'

export type ClosedPullRequest = { repository: string; number: number; comment: string }

export class GitHubFake implements GitHubPort {
  repository: string | undefined = undefined
  dependabotPullRequests: Array<number> = []
  securityUpdatesTurnedOff: Array<string> = []
  closedPullRequests: Array<ClosedPullRequest> = []

  findRepository(): string | undefined {
    return this.repository
  }

  turnOffSecurityUpdates(repository: string): void {
    this.securityUpdatesTurnedOff.push(repository)
  }

  listDependabotPullRequests(): Array<number> {
    return this.dependabotPullRequests
  }

  closePullRequest(repository: string, number: number, comment: string): void {
    this.closedPullRequests.push({ repository, number, comment })
  }
}
