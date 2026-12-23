import { ArrowUpRight, Clock, GitFork, Star } from 'lucide-react'
import { motion } from 'motion/react'
import {
  classifyGitHubRepo,
  formatGitHubDate,
  isPriorityRepo,
} from '../services/githubService'
import type { GitHubRepo } from '../types/github'
import { GitHubIcon } from './SocialLinks'

export interface GitHubRepositoryCardProps {
  repo: GitHubRepo
  index: number
}

const categoryShortLabels: Record<string, string> = {
  'ai-ml': 'AI / ML',
  'data-science': 'Data Science',
  'data-analytics': 'Analytics',
  'generative-ai': 'GenAI',
  python: 'Python',
  'software-engineering': 'Software',
}

export function GitHubRepositoryCard({ repo, index }: GitHubRepositoryCardProps) {
  const categories = classifyGitHubRepo(repo)
  const featured = isPriorityRepo(repo)
  const visibility = repo.visibility
    ? repo.visibility.charAt(0).toUpperCase() + repo.visibility.slice(1)
    : repo.private
      ? 'Private'
      : 'Public'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.03, 0.22) }}
      className="group flex h-full flex-col rounded-2xl border border-border-subtle bg-card p-5 transition-all duration-250 hover:-translate-y-0.5 hover:border-border-strong hover:bg-card-hover hover:shadow-[0_16px_36px_-20px_rgba(168,85,247,0.3)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md border border-border-subtle bg-bg-elevated px-2 py-0.5 font-mono text-[10px] text-muted uppercase">
            {visibility}
          </span>
          {featured ? (
            <span className="rounded-md border border-border-strong bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-medium text-accent-secondary uppercase">
              Priority
            </span>
          ) : null}
        </div>

        <GitHubIcon className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent-secondary" />
      </div>

      <h4 className="mt-3 truncate font-display text-base font-bold text-foreground group-hover:text-accent-secondary">
        {repo.name}
      </h4>

      <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-muted sm:text-sm">
        {repo.description?.trim() || 'No description provided on GitHub.'}
      </p>

      {/* Inferred categories */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {repo.language ? (
          <span className="rounded-md border border-border-strong bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-medium text-accent-secondary">
            {repo.language}
          </span>
        ) : null}
        {categories.slice(0, 2).map((cat) => (
          <span
            key={cat}
            className="rounded-md border border-border-subtle bg-bg-elevated px-2 py-0.5 font-mono text-[10px] text-muted"
          >
            {categoryShortLabels[cat] ?? cat}
          </span>
        ))}
      </div>

      {/* Stats + Link */}
      <div className="mt-5 flex items-center justify-between gap-2 border-t border-border-subtle pt-3.5 text-xs text-muted">
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1" title="Stars">
            <Star className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
            {repo.stargazers_count}
          </span>
          <span className="inline-flex items-center gap-1" title="Forks">
            <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
            {repo.forks_count}
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex" title="Last updated">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {formatGitHubDate(repo.updated_at)}
          </span>
        </div>

        <a
          href={repo.html_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent-secondary transition-colors hover:text-foreground"
        >
          View
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </motion.article>
  )
}
