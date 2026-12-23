import {
  BadgeCheck,
  Briefcase,
  Cpu,
  FlaskConical,
  FolderGit2,
  Globe,
  Loader2,
  Plus,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminPageHeader } from '../../components/admin/AdminUi'
import { fetchDashboardCounts } from '../../services/cmsService'
import type { DashboardCounts } from '../../types/cms'

export function DashboardOverviewPage() {
  const [counts, setCounts] = useState<DashboardCounts | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardCounts()
      .then((res) => {
        setCounts(res)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load dashboard counts.')
        setLoading(false)
      })
  }, [])

  const cards = [
    { label: 'Total Projects', value: counts?.totalProjects ?? 0, icon: FolderGit2, to: '/admin/projects' },
    { label: 'Published Projects', value: counts?.publishedProjects ?? 0, icon: Globe, to: '/admin/projects' },
    { label: 'Total Skills', value: counts?.totalSkills ?? 0, icon: Cpu, to: '/admin/skills' },
    { label: 'Experience Entries', value: counts?.experienceEntries ?? 0, icon: Briefcase, to: '/admin/experience' },
    { label: 'Certificates', value: counts?.certificates ?? 0, icon: BadgeCheck, to: '/admin/certificates' },
    { label: 'Research Entries', value: counts?.researchEntries ?? 0, icon: FlaskConical, to: '/admin/research' },
  ]

  return (
    <div>
      <AdminPageHeader
        title="Dashboard Overview"
        description="Manage published portfolio content, drafts, uploads, and site configuration."
        actions={
          <Link
            to="/admin/projects"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912] hover:bg-accent-secondary"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Manage Projects
          </Link>
        }
      />

      {error ? (
        <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="group rounded-2xl border border-border-subtle bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-border-strong hover:bg-card-hover"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-muted" aria-hidden="true" />
              ) : (
                <span className="font-display text-3xl font-bold text-foreground">
                  {value}
                </span>
              )}
            </div>
            <p className="mt-4 text-sm font-medium text-muted group-hover:text-foreground">
              {label}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border-subtle bg-card p-6">
          <h2 className="font-display text-base font-bold text-foreground">Quick Actions</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { to: '/admin/profile', label: 'Edit Profile' },
              { to: '/admin/resume', label: 'Upload Resume' },
              { to: '/admin/media', label: 'Open Media Library' },
              { to: '/admin/settings', label: 'Website Settings' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg border border-border-subtle bg-bg-elevated px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:text-accent-secondary"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-card p-6">
          <h2 className="font-display text-base font-bold text-foreground">Security Model</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Public visitors can only query rows where <code className="font-mono text-accent-secondary">status = &apos;published&apos;</code>.
            Every write, delete, and storage upload is enforced by PostgreSQL Row Level Security
            against <code className="font-mono text-accent-secondary">public.admin_users</code>.
          </p>
        </div>
      </div>
    </div>
  )
}
