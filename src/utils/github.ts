import type { GitHubRepo } from '../data/types'

export interface FetchGitHubReposOptions {
  username: string
  perPage?: number
  includeForks?: boolean
  signal?: AbortSignal
}

/**
 * Fetches public repositories for a given GitHub username using the REST API.
 * Intended for client-side showcase integration once `profile.githubUsername` is configured.
 */
export async function fetchGitHubRepos({
  username,
  perPage = 6,
  includeForks = false,
  signal,
}: FetchGitHubReposOptions): Promise<GitHubRepo[]> {
  const trimmed = username.trim()
  if (!trimmed) return []

  const url = `https://api.github.com/users/${encodeURIComponent(trimmed)}/repos?sort=updated&per_page=${perPage}`
  const response = await fetch(url, {
    signal,
    headers: {
      Accept: 'application/vnd.github+json',
    },
  })

  if (!response.ok) {
    throw new Error(`GitHub API request failed (${response.status})`)
  }

  const data = (await response.json()) as GitHubRepo[]
  return includeForks ? data : data.filter((repo) => !repo.fork)
}
