import { Loader2 } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export function ProtectedRoute() {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="portfolio-backdrop flex min-h-screen items-center justify-center p-6">
        <div className="glass flex items-center gap-3 rounded-2xl px-6 py-4 text-sm text-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-accent-secondary" aria-hidden="true" />
          Verifying administrator session...
        </div>
      </div>
    )
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
  }

  return <Outlet />
}
