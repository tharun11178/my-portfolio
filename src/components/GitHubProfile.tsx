import {
  ArrowUpRight,
  FolderGit2,
  MapPin,
  RefreshCw,
  Users,
} from 'lucide-react'
import { GITHUB_CONFIG } from '../config/github'
import type { GitHubUserProfile } from '../types/github'
import { Card } from './Card'
import { GitHubIcon } from './SocialLinks'

export interface GitHubProfileProps {
  profile: GitHubUserProfile | null
  loading: boolean
  error: string | null
  fromCache?: boolean
  onRefresh: () => void
}

export function GitHubProfile({
  profile,
  loading,
  error,
  fromCache = false,
  onRefresh,
}: GitHubProfileProps) {
  if (loading && !profile) {
    return (
      <Card variant="glass" className="animate-pulse p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-20 w-20 rounded-2xl bg-card-hover" />
          <div className="flex-1 space-y-2.5">
            <div className="h-5 w-44 rounded bg-card-hover" />
            <div className="h-4 w-64 rounded bg-card-hover" />
            <div className="h-3 w-36 rounded bg-card-hover" />
          </div>
        </div>
      </Card>
    )
  }

  if (error && !profile) {
    return (
      <Card variant="glass" className="p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-base font-semibold text-foreground">
              Could not load live GitHub profile
            </p>
            <p className="mt-1 text-sm text-muted">{error}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-accent-soft px-3.5 text-xs font-medium text-accent-secondary transition-colors hover:bg-accent/20"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
            <a
              href={GITHUB_CONFIG.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-elevated px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
            >
              Open GitHub
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </Card>
    )
  }

  if (!profile) return null

  const stats = [
    { label: 'Public Repos', value: profile.public_repos, icon: FolderGit2 },
    { label: 'Followers', value: profile.followers, icon: Users },
    { label: 'Following', value: profile.following, icon: Users },
  ]

  return (
    <Card variant="glass" className="relative overflow-hidden p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent-secondary via-accent to-violet-700"
      />

      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={profile.avatar_url}
            alt={`${profile.login} GitHub avatar`}
            loading="lazy"
            className="h-20 w-20 shrink-0 rounded-2xl border border-border-strong object-cover shadow-[0_0_24px_-6px_rgba(168,85,247,0.55)]"
          />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                {profile.name?.trim() || profile.login}
              </h3>
              <span className="rounded-md border border-border-strong bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-accent-secondary">
                @{profile.login}
              </span>
            </div>

            {profile.bio ? (
              <p className="mt-1.5 max-w-xl text-sm text-muted">{profile.bio}</p>
            ) : (
              <p className="mt-1.5 text-sm text-muted">
                Personal GitHub profile connected live via the public REST API.
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              {profile.location ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
                  {profile.location}
                </span>
              ) : null}
              <span className="font-mono text-[11px]">
                {fromCache ? 'Cached session data' : 'Live API response'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="grid grid-cols-3 gap-2.5">
            {stats.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-xl border border-border-subtle bg-bg-elevated/80 px-3.5 py-2.5 text-center"
              >
                <div className="flex items-center justify-center gap-1 font-display text-lg font-bold text-foreground">
                  <Icon className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
                  {value}
                </div>
                <p className="mt-0.5 text-[10px] font-medium tracking-wider text-muted uppercase">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={profile.html_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-secondary dark:text-[#0B0912]"
            >
              <GitHubIcon className="h-4 w-4" />
              GitHub Profile
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh GitHub data"
              title="Refresh live GitHub data"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-bg-elevated text-foreground transition-colors hover:border-border-strong hover:text-accent-secondary disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </Card>
  )
}
