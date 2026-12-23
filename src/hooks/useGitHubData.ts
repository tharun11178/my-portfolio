import { useCallback, useEffect, useState } from 'react'
import { fetchGitHubDashboard } from '../services/githubService'
import type { GitHubDashboardData } from '../types/github'

export interface UseGitHubDataState {
  data: GitHubDashboardData | null
  loading: boolean
  error: string | null
  refresh: () => void
}

export function useGitHubData(username: string): UseGitHubDataState {
  const [data, setData] = useState<GitHubDashboardData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshTick, setRefreshTick] = useState(0)

  const refresh = useCallback(() => {
    setRefreshTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    const trimmed = username.trim()
    if (!trimmed) {
      setData(null)
      setLoading(false)
      setError(null)
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetchGitHubDashboard(trimmed, {
      forceRefresh: refreshTick > 0,
      signal: controller.signal,
    })
      .then((result) => {
        setData(result)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Unable to fetch GitHub data.')
        setLoading(false)
      })

    return () => controller.abort()
  }, [username, refreshTick])

  return { data, loading, error, refresh }
}
