import type { Session, User } from '@supabase/supabase-js'
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export interface AuthContextValue {
  session: Session | null
  user: User | null
  isAdmin: boolean
  loading: boolean
  configured: boolean
  authError: string | null
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function checkAdminAllowlist(
  userId: string,
): Promise<{ allowed: boolean; reason?: string }> {
  if (!supabase) return { allowed: false, reason: 'Supabase is not configured.' }
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    if (error.code === 'PGRST205' || /could not find the table/i.test(error.message)) {
      return {
        allowed: false,
        reason:
          'Database setup incomplete: table public.admin_users does not exist yet. Run supabase/migrations/001_portfolio_cms_schema.sql through 003, then register your user UUID in supabase/local/004_register_admin.sql.',
      }
    }
    return {
      allowed: false,
      reason: `Unable to verify administrator role: ${error.message}`,
    }
  }

  if (!data?.user_id) {
    return {
      allowed: false,
      reason:
        'Unauthorized: This user is not registered as an administrator in public.admin_users.',
    }
  }

  return { allowed: true }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [authError, setAuthError] = useState<string | null>(null)
  const signingInRef = useRef(false)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true

    const hydrate = async (nextSession: Session | null) => {
      if (!active) return

      if (!nextSession?.user) {
        setSession(null)
        setIsAdmin(false)
        setLoading(false)
        return
      }

      try {
        const check = await checkAdminAllowlist(nextSession.user.id)
        if (!active) return

        if (!check.allowed) {
          setAuthError(
            check.reason ??
              'This account is not listed in public.admin_users. Only authorized administrators may access the dashboard.',
          )
          setIsAdmin(false)
          setSession(null)
          await supabase?.auth.signOut()
        } else {
          setAuthError(null)
          setSession(nextSession)
          setIsAdmin(true)
        }
      } catch (err: unknown) {
        if (!active) return
        setAuthError(
          err instanceof Error
            ? `Unable to verify administrator session: ${err.message}`
            : 'Unable to verify administrator session.',
        )
        setIsAdmin(false)
        setSession(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          if (active) {
            setAuthError(`Session check failed: ${error.message}`)
            setSession(null)
            setIsAdmin(false)
            setLoading(false)
          }
          return
        }
        void hydrate(data.session)
      })
      .catch((err: unknown) => {
        if (!active) return
        setAuthError(
          err instanceof Error ? `Session check failed: ${err.message}` : 'Session check failed.',
        )
        setSession(null)
        setIsAdmin(false)
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      // Skip duplicate allowlist check while explicit signIn() is in progress
      if (signingInRef.current) return
      void hydrate(nextSession)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env first.',
        }
      }

      signingInRef.current = true
      setAuthError(null)
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (error || !data.user) {
          const message = error?.message || 'Invalid email or password.'
          setAuthError(message)
          return { ok: false, error: message }
        }

        const check = await checkAdminAllowlist(data.user.id)
        if (!check.allowed) {
          await supabase.auth.signOut()
          const message =
            check.reason ??
            'Unauthorized: This user is not registered as an administrator in public.admin_users.'
          setAuthError(message)
          setIsAdmin(false)
          setSession(null)
          return { ok: false, error: message }
        }

        setSession(data.session)
        setIsAdmin(true)
        setAuthError(null)
        return { ok: true }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unable to sign in.'
        setAuthError(message)
        return { ok: false, error: message }
      } finally {
        signingInRef.current = false
        setLoading(false)
      }
    },
    [],
  )

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setSession(null)
    setIsAdmin(false)
    setAuthError(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isAdmin,
        loading,
        configured: isSupabaseConfigured,
        authError,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}
