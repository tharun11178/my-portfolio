import { AlertTriangle, ArrowUpRight, Users } from 'lucide-react'
import {
  Card,
  GitHubActivity,
  GitHubProfile,
  GitHubRepositoryGrid,
  SectionHeading,
} from '../components'
import { COLLABORATIVE_PROJECTS, GITHUB_CONFIG } from '../config/github'
import { useGitHubData } from '../hooks'

export function GitHubSection() {
  const { data, loading, error, refresh } = useGitHubData(GITHUB_CONFIG.username)

  return (
    <section
      id="github"
      className="scroll-mt-20 border-t border-border-subtle py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-5 sm:px-8">
        <SectionHeading
          eyebrow="Open Source · GitHub Integration"
          title="Live GitHub Profile & Repositories"
          description={`Connected directly to Tharun's personal GitHub account (@${GITHUB_CONFIG.username}) using the public GitHub REST API with session caching.`}
          className="mb-0"
        />

        {/* Personal GitHub Profile */}
        <GitHubProfile
          profile={data?.profile ?? null}
          loading={loading}
          error={error}
          fromCache={data?.fromCache}
          onRefresh={refresh}
        />

        {/* Language Distribution & Recent Public Activity */}
        {data ? (
          <GitHubActivity repos={data.repos} events={data.events} />
        ) : null}

        {/* Dynamic Personal Repository Showcase */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
              Personal Repositories
            </h3>
            <span className="font-mono text-xs text-muted">
              Owner: @{GITHUB_CONFIG.username}
            </span>
          </div>

          <GitHubRepositoryGrid
            repos={data?.repos ?? []}
            loading={loading}
            error={error}
          />
        </div>

        {/* Collaborative Group Project Attribution (strictly separated from personal repos) */}
        <div className="space-y-4 border-t border-border-subtle pt-10">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 font-mono text-xs font-medium tracking-widest text-accent-secondary uppercase">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Collaborative Attribution
            </p>
            <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
              Collaborative Group Projects
            </h3>
            <p className="mt-1.5 text-sm text-muted">
              Team repositories hosted on collaborator accounts are attributed separately and never
              counted as Tharun&apos;s personal GitHub profile or owned repository stats.
            </p>
          </div>

          <div className="grid gap-5">
            {COLLABORATIVE_PROJECTS.map((project) => (
              <Card key={project.id} variant="glass" className="p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 space-y-2">
                    <span className="inline-flex rounded-md border border-border-strong bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent-secondary">
                      {project.category}
                    </span>
                    <h4 className="break-words font-display text-lg font-bold text-foreground sm:text-xl">
                      {project.name}
                    </h4>
                    <p className="text-sm text-muted">{project.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-accent-soft px-3.5 text-xs font-medium text-accent-secondary transition-colors hover:bg-accent/20"
                    >
                      Original Repository
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={project.ownerProfileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-elevated px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
                    >
                      Owner: {project.owner}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 border-t border-border-subtle pt-4 md:grid-cols-2">
                  <div className="rounded-xl border border-border-subtle bg-bg-elevated/65 p-3.5">
                    <p className="font-mono text-[11px] font-semibold tracking-wider text-accent-secondary uppercase">
                      Attribution
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {project.attributionNote}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border-subtle bg-bg-elevated/65 p-3.5">
                    <p className="font-mono text-[11px] font-semibold tracking-wider text-accent-secondary uppercase">
                      Verified Contributions
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {project.contributionSummary}
                    </p>
                  </div>
                </div>

                {project.verificationNote ? (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{project.verificationNote}</span>
                  </div>
                ) : null}
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
