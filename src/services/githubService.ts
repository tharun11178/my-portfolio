import { GITHUB_CONFIG } from '../config/github'
import type {
  GitHubCategoryMeta,
  GitHubDashboardData,
  GitHubLanguageStat,
  GitHubPublicEvent,
  GitHubRepo,
  GitHubRepoCategory,
  GitHubUserProfile,
} from '../types/github'

export const GITHUB_REPO_CATEGORIES: readonly GitHubCategoryMeta[] = [
  { id: 'all', label: 'All Repositories' },
  { id: 'ai-ml', label: 'AI / ML' },
  { id: 'data-science', label: 'Data Science' },
  { id: 'data-analytics', label: 'Data Analytics' },
  { id: 'generative-ai', label: 'Generative AI' },
  { id: 'python', label: 'Python' },
  { id: 'software-engineering', label: 'Software Engineering' },
]

interface CachedPayload {
  profile: GitHubUserProfile
  repos: GitHubRepo[]
  events: GitHubPublicEvent[]
  fetchedAt: number
  rateLimitRemaining: number | null
}

function getCacheKey(username: string): string {
  return `${GITHUB_CONFIG.cacheKeyPrefix}${username.toLowerCase()}`
}

function readCache(username: string): CachedPayload | null {
  try {
    const raw = window.sessionStorage.getItem(getCacheKey(username))
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedPayload
    if (!parsed?.fetchedAt || Date.now() - parsed.fetchedAt > GITHUB_CONFIG.cacheTtlMs) {
      window.sessionStorage.removeItem(getCacheKey(username))
      return null
    }
    return parsed
  } catch {
    return null
  }
}

function writeCache(username: string, payload: CachedPayload): void {
  try {
    window.sessionStorage.setItem(getCacheKey(username), JSON.stringify(payload))
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function parseRateLimitRemaining(response: Response): number | null {
  const header = response.headers.get('x-ratelimit-remaining')
  if (!header) return null
  const num = Number.parseInt(header, 10)
  return Number.isNaN(num) ? null : num
}

function buildApiErrorMessage(response: Response, fallback: string): string {
  const remaining = parseRateLimitRemaining(response)
  if (response.status === 403 && remaining === 0) {
    const resetHeader = response.headers.get('x-ratelimit-reset')
    if (resetHeader) {
      const resetTime = new Date(Number.parseInt(resetHeader, 10) * 1000)
      return `GitHub API rate limit reached. Try again after ${resetTime.toLocaleTimeString()}.`
    }
    return 'GitHub API rate limit reached. Please try again later.'
  }
  if (response.status === 404) {
    return 'GitHub profile or resource was not found.'
  }
  return `${fallback} (HTTP ${response.status})`
}

async function fetchJson<T>(
  url: string,
  errorFallback: string,
  signal?: AbortSignal,
): Promise<{ data: T; rateLimitRemaining: number | null }> {
  const response = await fetch(url, {
    signal,
    headers: {
      Accept: 'application/vnd.github+json',
    },
  })

  if (!response.ok) {
    throw new Error(buildApiErrorMessage(response, errorFallback))
  }

  return {
    data: (await response.json()) as T,
    rateLimitRemaining: parseRateLimitRemaining(response),
  }
}

export async function fetchGitHubProfile(
  username: string,
  signal?: AbortSignal,
): Promise<{ data: GitHubUserProfile; rateLimitRemaining: number | null }> {
  const url = `${GITHUB_CONFIG.apiBaseUrl}/users/${encodeURIComponent(username)}`
  return fetchJson<GitHubUserProfile>(url, 'Unable to fetch GitHub profile', signal)
}

export async function fetchGitHubRepos(
  username: string,
  signal?: AbortSignal,
): Promise<{ data: GitHubRepo[]; rateLimitRemaining: number | null }> {
  const url = `${GITHUB_CONFIG.apiBaseUrl}/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${GITHUB_CONFIG.maxReposPerPage}`
  const result = await fetchJson<GitHubRepo[]>(url, 'Unable to fetch GitHub repositories', signal)
  return {
    data: result.data.filter((repo) => !repo.fork),
    rateLimitRemaining: result.rateLimitRemaining,
  }
}

export async function fetchGitHubPublicEvents(
  username: string,
  signal?: AbortSignal,
): Promise<GitHubPublicEvent[]> {
  try {
    const url = `${GITHUB_CONFIG.apiBaseUrl}/users/${encodeURIComponent(username)}/events/public?per_page=${GITHUB_CONFIG.recentEventsLimit}`
    const result = await fetchJson<GitHubPublicEvent[]>(
      url,
      'Unable to fetch recent GitHub activity',
      signal,
    )
    return Array.isArray(result.data) ? result.data : []
  } catch {
    // Public events are supplemental; do not fail the entire GitHub section if unavailable
    return []
  }
}

export async function fetchGitHubDashboard(
  username: string,
  options: { forceRefresh?: boolean; signal?: AbortSignal } = {},
): Promise<GitHubDashboardData> {
  const trimmed = username.trim()
  if (!trimmed) {
    throw new Error('GitHub username is not configured.')
  }

  if (!options.forceRefresh) {
    const cached = readCache(trimmed)
    if (cached) {
      return {
        ...cached,
        fromCache: true,
      }
    }
  }

  const [profileRes, reposRes, events] = await Promise.all([
    fetchGitHubProfile(trimmed, options.signal),
    fetchGitHubRepos(trimmed, options.signal),
    fetchGitHubPublicEvents(trimmed, options.signal),
  ])

  const payload: CachedPayload = {
    profile: profileRes.data,
    repos: sortReposByPriority(reposRes.data),
    events,
    fetchedAt: Date.now(),
    rateLimitRemaining: reposRes.rateLimitRemaining ?? profileRes.rateLimitRemaining,
  }

  writeCache(trimmed, payload)

  return {
    ...payload,
    fromCache: false,
  }
}

/**
 * Assigns transparent display categories based strictly on repo name, description,
 * topics, and primary language returned by GitHub.
 */
export function classifyGitHubRepo(repo: GitHubRepo): Exclude<GitHubRepoCategory, 'all'>[] {
  const haystack = [repo.name, repo.description ?? '', ...(repo.topics ?? [])]
    .join(' ')
    .toLowerCase()

  const categories = new Set<Exclude<GitHubRepoCategory, 'all'>>()

  if (/(federated|ml|machine[- ]learning|iris|ai[- ]|deep[- ]learning|model|amg|neural)/.test(haystack)) {
    categories.add('ai-ml')
  }

  if (/(genai|gen[- ]ai|llm|gpt|chatbot|rag|agent)/.test(haystack)) {
    categories.add('generative-ai')
  }

  if (/(iris|data[- ]science|dataset|predict|model|federated|amg)/.test(haystack)) {
    categories.add('data-science')
  }

  if (/(insight|analytics|analysis|dashboard|crime|visualization|sql|bi)/.test(haystack)) {
    categories.add('data-analytics')
  }

  if (repo.language?.toLowerCase() === 'python') {
    categories.add('python')
  }

  if (
    /(portfolio|frontend|backend|api|web|app|react|student|health)/.test(haystack) ||
    ['typescript', 'javascript', 'html', 'css', 'java'].includes(
      repo.language?.toLowerCase() ?? '',
    )
  ) {
    categories.add('software-engineering')
  }

  if (categories.size === 0) {
    categories.add('software-engineering')
  }

  return Array.from(categories)
}

export function isPriorityRepo(repo: GitHubRepo): boolean {
  const cats = classifyGitHubRepo(repo)
  return cats.some((cat) =>
    ['ai-ml', 'data-science', 'data-analytics', 'generative-ai', 'python'].includes(cat),
  )
}

export function sortReposByPriority(repos: GitHubRepo[]): GitHubRepo[] {
  return [...repos].sort((a, b) => {
    const priorityDiff = Number(isPriorityRepo(b)) - Number(isPriorityRepo(a))
    if (priorityDiff !== 0) return priorityDiff
    if (b.stargazers_count !== a.stargazers_count) return b.stargazers_count - a.stargazers_count
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  })
}

export function computeLanguageStats(repos: readonly GitHubRepo[]): GitHubLanguageStat[] {
  const counts = new Map<string, number>()

  for (const repo of repos) {
    if (!repo.language) continue
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1)
  }

  const total = Array.from(counts.values()).reduce((sum, count) => sum + count, 0)
  if (total === 0) return []

  return Array.from(counts.entries())
    .map(([language, count]) => ({
      language,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count)
}

export function formatGitHubDate(isoString: string): string {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatGitHubEventLabel(event: GitHubPublicEvent): string {
  switch (event.type) {
    case 'PushEvent': {
      const count = event.payload?.size ?? event.payload?.commits?.length ?? 0
      return count > 0 ? `Pushed ${count} commit${count === 1 ? '' : 's'} to` : 'Pushed updates to'
    }
    case 'CreateEvent':
      return event.payload?.ref_type
        ? `Created ${event.payload.ref_type} in`
        : 'Created repository'
    case 'IssuesEvent':
      return `${event.payload?.action ?? 'Updated'} issue in`
    case 'PullRequestEvent':
      return `${event.payload?.action ?? 'Updated'} pull request in`
    case 'WatchEvent':
      return 'Starred'
    case 'ForkEvent':
      return 'Forked'
    default:
      return `${event.type.replace(/Event$/, '')} activity on`
  }
}
