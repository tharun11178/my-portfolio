import { useEffect, useState } from 'react'
import type { GitHubRepo } from '../data/types'
import { fetchGitHubRepos } from '../utils/github'

export interface UseGitHubReposState {
  repos: GitHubRepo[]
  loading: boolean
  error: string | null
}

/**
 * Fetches GitHub repositories when a username is provided.
 * Safely stays idle when `username` is empty so no unnecessary requests run.
 */
export function useGitHubRepos(username: string, perPage = 6): UseGitHubReposState {
  const [state, setState] = useState<UseGitHubReposState>({
    repos: [],
    loading: false,
    error: null,
  })

  useEffect(() => {
    const trimmed = username.trim()
    if (!trimmed) {
      setState({ repos: [], loading: false, error: null })
      return
    }

    const controller = new AbortController()
    setState({ repos: [], loading: true, error: null })

    fetchGitHubRepos({ username: trimmed, perPage, signal: controller.signal })
      .then((repos) => {
        setState({ repos, loading: false, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const message = err instanceof Error ? err.message : 'Unable to load repositories'
        setState({ repos: [], loading: false, error: message })
      })

    return () => controller.abort()
  }, [username, perPage])

  return state
}
