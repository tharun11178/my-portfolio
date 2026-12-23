import type { CollaborativeProject } from '../types/github'

/**
 * Central GitHub configuration for Tharun's personal portfolio.
 *
 * IMPORTANT:
 * - `username` and `profileUrl` belong exclusively to Tharun's personal GitHub account.
 * - Collaborator accounts (such as `Prince-1010`) must NEVER be configured here.
 */
export const GITHUB_CONFIG = {
  username: 'tharun11178',
  profileUrl: 'https://github.com/tharun11178',
  apiBaseUrl: 'https://api.github.com',
  maxReposPerPage: 100,
  recentEventsLimit: 8,
  /** Cache GitHub REST responses in sessionStorage to respect unauthenticated rate limits (60 req/hr). */
  cacheTtlMs: 10 * 60 * 1000,
  cacheKeyPrefix: 'tharun-portfolio-gh-v1:',
} as const

/**
 * Separately attributed collaborative repositories owned by teammates or collaborators.
 * These are never mixed into Tharun's personal profile statistics or owned repository count.
 */
export const COLLABORATIVE_PROJECTS: readonly CollaborativeProject[] = [
  {
    id: 'collab-federated-swarm',
    name: 'Privacy-Preserving-Federated-Swarm-Intelligence',
    owner: 'Prince-1010',
    ownerProfileUrl: 'https://github.com/Prince-1010',
    repoUrl:
      'https://github.com/Prince-1010/Privacy-Preserving-Federated-Swarm-Intelligence',
    category: 'AI / ML · Collaborative Group Project',
    description:
      'Group project repository for Privacy-Preserving Federated Swarm Intelligence. Owned by collaborator Prince-1010 and attributed to the project team.',
    attributionNote:
      'Collaborative project — repository ownership belongs to collaborator Prince-1010 and the team, not Tharun personally. Individual contributions should only be listed when backed by verified work or Git history.',
    contributionSummary:
      'Placeholder — document Tharun’s specific verified commits or modules once confirmed from the repository Git history.',
    verificationNote:
      'Public API check returned 404 when last verified (repository may be private, renamed, or moved).',
  },
]
