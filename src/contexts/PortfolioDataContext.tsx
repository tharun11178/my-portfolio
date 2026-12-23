import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  fetchPublicPortfolioData,
  type PublicPortfolioBundle,
} from '../services/cmsService'

const CACHE_KEY = 'tharun-portfolio-public-cms-v1'
const CACHE_TTL_MS = 2 * 60 * 1000 // 2 minutes short cache

function readCache(): PublicPortfolioBundle | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { at: number; data: PublicPortfolioBundle }
    if (!parsed?.at || Date.now() - parsed.at > CACHE_TTL_MS) {
      window.sessionStorage.removeItem(CACHE_KEY)
      return null
    }
    return parsed.data
  } catch {
    return null
  }
}

function writeCache(data: PublicPortfolioBundle): void {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }))
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function clearPublicPortfolioCache(): void {
  try {
    window.sessionStorage.removeItem(CACHE_KEY)
  } catch {
    // Ignore
  }
}

export interface PortfolioDataContextValue {
  data: PublicPortfolioBundle | null
  source: 'supabase' | 'static'
  loading: boolean
  error: string | null
  configured: boolean
  refresh: (options?: { force?: boolean }) => Promise<void>
}

const PortfolioDataContext = createContext<PortfolioDataContextValue | null>(null)

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicPortfolioBundle | null>(() =>
    isSupabaseConfigured ? readCache() : null,
  )
  const [loading, setLoading] = useState(isSupabaseConfigured && !readCache())
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async (options: { force?: boolean } = {}) => {
    if (!isSupabaseConfigured) {
      setData(null)
      setLoading(false)
      setError(null)
      return
    }

    if (options.force) {
      clearPublicPortfolioCache()
    } else {
      const cached = readCache()
      if (cached) {
        setData(cached)
        setLoading(false)
        setError(null)
        return
      }
    }

    setLoading(true)
    setError(null)
    try {
      const result = await fetchPublicPortfolioData()
      if (result) {
        writeCache(result)
      }
      setData(result)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load published portfolio data.')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return (
    <PortfolioDataContext.Provider
      value={{
        data,
        source: data ? 'supabase' : 'static',
        loading,
        error,
        configured: isSupabaseConfigured,
        refresh,
      }}
    >
      {children}
    </PortfolioDataContext.Provider>
  )
}

export function usePortfolioData(): PortfolioDataContextValue {
  const ctx = useContext(PortfolioDataContext)
  if (!ctx) {
    throw new Error('usePortfolioData must be used inside <PortfolioDataProvider>')
  }
  return ctx
}
