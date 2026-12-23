import { Activity, Code2, GitFork, Star } from 'lucide-react'
import {
  computeLanguageStats,
  formatGitHubDate,
  formatGitHubEventLabel,
} from '../services/githubService'
import type { GitHubPublicEvent, GitHubRepo } from '../types/github'
import { Card } from './Card'

export interface GitHubActivityProps {
  repos: readonly GitHubRepo[]
  events: readonly GitHubPublicEvent[]
}

/**
 * Displays verified programming language distribution, repository stats,
 * and recent public events returned by GitHub's REST API.
 * Never fabricates contribution heatmaps or unverified activity counts.
 */
export function GitHubActivity({ repos, events }: GitHubActivityProps) {
  const languageStats = computeLanguageStats(repos)
  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0)
  const totalForks = repos.reduce((sum, r) => sum + r.forks_count, 0)

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Language distribution & aggregate repo stats */}
      <Card variant="default" className="lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="flex items-center gap-2 font-display text-base font-semibold text-foreground">
            <Code2 className="h-4 w-4 text-accent-secondary" aria-hidden="true" />
            Language Distribution
          </h4>
          <span className="font-mono text-[10px] text-muted uppercase">
            From public repos
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-border-subtle bg-bg-elevated p-3">
            <p className="inline-flex items-center gap-1.5 font-display text-lg font-bold text-foreground">
              <Star className="h-4 w-4 text-accent-secondary" aria-hidden="true" />
              {totalStars}
            </p>
            <p className="text-[11px] text-muted">Total Stars</p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-bg-elevated p-3">
            <p className="inline-flex items-center gap-1.5 font-display text-lg font-bold text-foreground">
              <GitFork className="h-4 w-4 text-accent-secondary" aria-hidden="true" />
              {totalForks}
            </p>
            <p className="text-[11px] text-muted">Total Forks</p>
          </div>
        </div>

        {languageStats.length > 0 ? (
          <div className="mt-5 space-y-3">
            {languageStats.map((stat) => (
              <div key={stat.language}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{stat.language}</span>
                  <span className="font-mono text-muted">
                    {stat.count} repo{stat.count === 1 ? '' : 's'} · {stat.percentage}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${stat.language} share of public repositories`}
                  aria-valuenow={stat.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 w-full overflow-hidden rounded-full bg-bg-elevated"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent to-accent-secondary"
                    style={{ width: `${stat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-xs text-muted">
            Primary language metadata is not available for the returned repositories.
          </p>
        )}
      </Card>

      {/* Recent public activity feed */}
      <Card variant="default" className="lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <h4 className="flex items-center gap-2 font-display text-base font-semibold text-foreground">
            <Activity className="h-4 w-4 text-accent-secondary" aria-hidden="true" />
            Recent Public Activity
          </h4>
          <span className="font-mono text-[10px] text-muted uppercase">
            GitHub Events API
          </span>
        </div>

        {events.length > 0 ? (
          <ul className="mt-4 divide-y divide-border-subtle">
            {events.map((event) => (
              <li
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs sm:text-sm"
              >
                <p className="text-muted">
                  <span>{formatGitHubEventLabel(event)} </span>
                  <a
                    href={`https://github.com/${event.repo.name}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs font-medium text-foreground hover:text-accent-secondary"
                  >
                    {event.repo.name}
                  </a>
                </p>
                <span className="shrink-0 font-mono text-[11px] text-muted">
                  {formatGitHubDate(event.created_at)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-xl border border-border-subtle bg-bg-elevated/60 px-4 py-6 text-center">
            <p className="text-xs text-muted">
              No recent public events returned by the GitHub Events API right now (GitHub retains
              public event streams for a limited window).
            </p>
          </div>
        )}

        <p className="mt-4 border-t border-border-subtle pt-3 text-[11px] text-muted">
          Note: Contribution heatmaps are intentionally omitted because GitHub&apos;s unauthenticated
          REST API does not expose full private/annual contribution graphs.
        </p>
      </Card>
    </div>
  )
}
