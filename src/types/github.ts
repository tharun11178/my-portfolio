export interface GitHubUserProfile {
  login: string
  name: string | null
  avatar_url: string
  html_url: string
  public_repos: number
  followers: number
  following: number
  bio: string | null
  location: string | null
  blog: string | null
  created_at: string
}

export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  topics?: string[]
  updated_at: string
  pushed_at?: string
  visibility?: string
  private?: boolean
  fork: boolean
  archived?: boolean
}

export interface GitHubPublicEvent {
  id: string
  type: string
  created_at: string
  repo: {
    name: string
    url: string
  }
  payload?: {
    action?: string
    ref_type?: string
    size?: number
    commits?: Array<{ sha: string; message: string }>
  }
}

export type GitHubRepoCategory =
  | 'all'
  | 'ai-ml'
  | 'data-science'
  | 'data-analytics'
  | 'generative-ai'
  | 'python'
  | 'software-engineering'

export interface GitHubCategoryMeta {
  id: GitHubRepoCategory
  label: string
}

export interface GitHubLanguageStat {
  language: string
  count: number
  percentage: number
}

export interface GitHubDashboardData {
  profile: GitHubUserProfile
  repos: GitHubRepo[]
  events: GitHubPublicEvent[]
  fetchedAt: number
  rateLimitRemaining: number | null
  fromCache: boolean
}

export interface CollaborativeProject {
  id: string
  name: string
  owner: string
  ownerProfileUrl: string
  repoUrl: string
  category: string
  description: string
  attributionNote: string
  contributionSummary: string
  verificationNote?: string
}
