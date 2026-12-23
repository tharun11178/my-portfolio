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

export interface PortfolioDataContextValue {
  data: PublicPortfolioBundle | null
  source: 'supabase' | 'static'
  loading: boolean
  error: string | null
  configured: boolean
  refresh: () => Promise<void>
}

const PortfolioDataContext = createContext<PortfolioDataContextValue | null>(null)

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicPortfolioBundle | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setData(null)
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const result = await fetchPublicPortfolioData()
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
