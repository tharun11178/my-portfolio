import { ArrowLeft, AlertTriangle, Loader2, Lock, ShieldCheck } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export function AdminLoginPage() {
  const { user, isAdmin, loading, configured, authError, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const requestedFrom =
    location.state &&
    typeof location.state === 'object' &&
    'from' in location.state &&
    typeof location.state.from === 'string' &&
    location.state.from.startsWith('/admin') &&
    location.state.from !== '/admin/login'
      ? location.state.from
      : '/admin'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!loading && user && isAdmin) {
    return <Navigate to={requestedFrom} replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter both your administrator email and password.')
      return
    }
    setError(null)
    setSubmitting(true)
    const result = await signIn(email, password)
    setSubmitting(false)
    if (result.ok) {
      navigate(requestedFrom, { replace: true })
    } else {
      setError(result.error ?? 'Sign-in failed.')
    }
  }

  return (
    <div className="portfolio-backdrop flex min-h-screen flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Public Portfolio
        </Link>

        <div className="glass relative overflow-hidden rounded-3xl p-7 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent-secondary via-accent to-violet-700"
          />

          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">
                Admin Dashboard Sign In
              </h1>
              <p className="text-xs text-muted">
                Authorized administrator access only · No public registration
              </p>
            </div>
          </div>

          {!configured ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">Supabase is not configured yet</p>
                <p className="leading-relaxed">
                  Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in{' '}
                  <code className="font-mono">.env</code>, run the SQL migrations in{' '}
                  <code className="font-mono">supabase/migrations/</code>, and add your auth user
                  UUID to <code className="font-mono">public.admin_users</code>.
                </p>
              </div>
            </div>
          ) : null}

          {error || authError ? (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-700 dark:text-rose-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error || authError}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-foreground">Administrator Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                disabled={!configured || submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-border-subtle bg-bg px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-foreground">Password</span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
                disabled={!configured || submitting}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-border-subtle bg-bg px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none disabled:opacity-60"
              />
            </label>

            <button
              type="submit"
              disabled={!configured || submitting}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(168,85,247,0.65)] transition-colors hover:bg-accent-secondary disabled:cursor-not-allowed disabled:opacity-55 dark:text-[#0B0912]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Sign In to Admin CMS
                </>
              )}
            </button>
          </form>

          <p className="mt-6 border-t border-border-subtle pt-4 text-center text-[11px] text-muted">
            Protected by Supabase Authentication &amp; PostgreSQL Row Level Security.
          </p>
        </div>
      </div>
    </div>
  )
}
