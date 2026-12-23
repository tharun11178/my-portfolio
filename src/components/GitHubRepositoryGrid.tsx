import { FolderGit2, Search, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import {
  classifyGitHubRepo,
  GITHUB_REPO_CATEGORIES,
  isPriorityRepo,
} from '../services/githubService'
import type { GitHubRepo, GitHubRepoCategory } from '../types/github'
import { cn } from '../utils/cn'
import { Card } from './Card'
import { GitHubRepositoryCard } from './GitHubRepositoryCard'

export interface GitHubRepositoryGridProps {
  repos: readonly GitHubRepo[]
  loading: boolean
  error: string | null
}

export function GitHubRepositoryGrid({ repos, loading, error }: GitHubRepositoryGridProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<GitHubRepoCategory>('all')
  const [priorityOnly, setPriorityOnly] = useState(false)

  const filteredRepos = useMemo(() => {
    const q = query.trim().toLowerCase()
    return repos.filter((repo) => {
      if (priorityOnly && !isPriorityRepo(repo)) return false
      if (category !== 'all' && !classifyGitHubRepo(repo).includes(category)) return false
      if (q) {
        const hay = `${repo.name} ${repo.description ?? ''} ${repo.language ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [repos, query, category, priorityOnly])

  const getCategoryCount = (catId: GitHubRepoCategory) => {
    if (catId === 'all') return repos.length
    return repos.filter((repo) => classifyGitHubRepo(repo).includes(catId)).length
  }

  if (loading && repos.length === 0) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Card key={i} variant="default" className="h-52 animate-pulse p-5">
            <div className="h-4 w-20 rounded bg-card-hover" />
            <div className="mt-4 h-5 w-40 rounded bg-card-hover" />
            <div className="mt-3 h-3 w-full rounded bg-card-hover" />
            <div className="mt-2 h-3 w-2/3 rounded bg-card-hover" />
          </Card>
        ))}
      </div>
    )
  }

  if (error && repos.length === 0) {
    return (
      <Card variant="default" className="p-8 text-center">
        <p className="text-sm font-medium text-foreground">Unable to load repositories</p>
        <p className="mt-1 text-xs text-muted">{error}</p>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter GitHub repositories by category"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-border-subtle bg-bg-elevated/70 p-1.5"
        >
          {GITHUB_REPO_CATEGORIES.map((cat) => {
            const active = category === cat.id
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={cn(
                  'relative cursor-pointer rounded-xl px-3 py-1.5 text-xs font-medium transition-colors',
                  active ? 'text-foreground' : 'text-muted hover:text-foreground',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="gh-category-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-border-strong bg-accent-soft"
                  />
                ) : null}
                <span>{cat.label}</span>
                <span className="ml-1 font-mono text-[10px] opacity-70">
                  {getCategoryCount(cat.id)}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:min-w-[230px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search repositories..."
              aria-label="Search GitHub repositories"
              className="h-10 w-full rounded-xl border border-border-subtle bg-bg-elevated pr-8 pl-9 text-xs text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none sm:text-sm"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear repository search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setPriorityOnly((prev) => !prev)}
            aria-pressed={priorityOnly}
            className={cn(
              'inline-flex h-10 shrink-0 cursor-pointer items-center rounded-xl border px-3.5 text-xs font-medium transition-colors',
              priorityOnly
                ? 'border-border-strong bg-accent-soft text-accent-secondary'
                : 'border-border-subtle bg-bg-elevated text-muted hover:border-border-strong hover:text-foreground',
            )}
          >
            Priority Only
          </button>
        </div>
      </div>

      {/* Results */}
      {filteredRepos.length === 0 ? (
        <Card variant="glass" className="py-12 text-center">
          <FolderGit2 className="mx-auto h-8 w-8 text-accent-secondary" aria-hidden="true" />
          <p className="mt-3 text-base font-medium text-foreground">No matching repositories found</p>
          <p className="mt-1 text-xs text-muted">
            Try clearing your search query or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('all')
              setPriorityOnly(false)
            }}
            className="mt-4 inline-flex h-9 cursor-pointer items-center rounded-lg border border-border-strong bg-accent-soft px-3.5 text-xs font-medium text-accent-secondary hover:bg-accent/20"
          >
            Reset Filters
          </button>
        </Card>
      ) : (
        <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredRepos.map((repo, idx) => (
              <GitHubRepositoryCard key={repo.id} repo={repo} index={idx} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}
