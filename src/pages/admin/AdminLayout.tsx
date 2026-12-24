import {
  Award,
  BadgeCheck,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FlaskConical,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  User,
  UserRound,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { clearPublicPortfolioCache } from '../../contexts/PortfolioDataContext'
import { cn } from '../../utils/cn'

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile Management', icon: User },
  { to: '/admin/about', label: 'About Me', icon: UserRound },
  { to: '/admin/skills', label: 'Skills Management', icon: Cpu },
  { to: '/admin/projects', label: 'Projects Management', icon: FolderGit2 },
  { to: '/admin/experience', label: 'Experience Management', icon: Briefcase },
  { to: '/admin/education', label: 'Education Management', icon: GraduationCap },
  { to: '/admin/research', label: 'Research Management', icon: FlaskConical },
  { to: '/admin/achievements', label: 'Achievements Management', icon: Award },
  { to: '/admin/certificates', label: 'Certificates', icon: BadgeCheck },
  { to: '/admin/resume', label: 'Resume Management', icon: FileText },
  { to: '/admin/contact', label: 'Contact Information', icon: Mail },
  { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
] as const

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
        <Link
          to="/admin"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 font-display text-base font-bold tracking-[0.08em] text-foreground uppercase"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-strong bg-accent-soft font-mono text-sm text-accent-secondary">
            T
          </span>
          <span>
            ADMIN<span className="text-accent">.</span>CMS
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-card text-foreground lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {SIDEBAR_ITEMS.map(({ to, label, icon: Icon, ...rest }) => {
          const end = 'end' in rest ? rest.end : false
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors sm:text-sm',
                  isActive
                    ? 'border border-border-strong bg-accent-soft text-accent-secondary'
                    : 'border border-transparent text-muted hover:bg-card hover:text-foreground',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="space-y-2 border-t border-border-subtle p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          onClick={() => clearPublicPortfolioCache()}
          className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:text-accent-secondary"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <div className="truncate px-2 text-[11px] text-muted" title={user?.email ?? ''}>
          {user?.email ?? 'Admin'}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="dark min-h-screen bg-[#0B0912] text-[#F8FAFC]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border-subtle bg-[#120e1c]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open admin menu"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-card text-foreground"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="font-display text-sm font-bold tracking-[0.08em] uppercase">
          THARUN <span className="text-accent">ADMIN</span>
        </span>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          onClick={() => clearPublicPortfolioCache()}
          aria-label="View public site"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-card text-foreground"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </header>

      {/* Mobile Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="relative z-10 h-full w-72 border-r border-border-subtle bg-[#120e1c]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-border-subtle bg-[#120e1c] lg:block">
          {sidebarContent}
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
