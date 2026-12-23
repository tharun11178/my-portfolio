import { ArrowUpRight, Eye, Star } from 'lucide-react'
import { motion } from 'motion/react'
import type { ProjectItem } from '../data/types'
import { cn } from '../utils/cn'
import { ProjectCover } from './ProjectCover'
import { GitHubIcon } from './SocialLinks'

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

export interface ProjectCardProps {
  project: ProjectItem
  index: number
  onSelect: (project: ProjectItem) => void
}

const statusColors: Record<ProjectItem['completionStatus'], string> = {
  Completed: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  'In Progress': 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  'Verification Pending': 'border-border-strong bg-bg/80 text-accent-secondary',
  'Concept / Planned': 'border-border-subtle bg-bg/80 text-muted',
}

export function ProjectCard({ project, index, onSelect }: ProjectCardProps) {
  const visibleTech = project.technologies.slice(0, 4)
  const extraCount = project.technologies.length - visibleTech.length
  const hasGithub = Boolean(project.githubUrl?.trim())
  const hasLive = Boolean(project.liveUrl?.trim())

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.38,
        delay: Math.min(index * 0.05, 0.25),
        ease: EASE_OUT_EXPO,
      }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-[0_12px_36px_-22px_rgba(11,9,18,0.65)] transition-all duration-300 hover:-translate-y-1 hover:border-border-strong hover:bg-card-hover hover:shadow-[0_20px_48px_-20px_rgba(168,85,247,0.32)]"
    >
      {/* Cover + Badges */}
      <div className="relative border-b border-border-subtle">
        <button
          type="button"
          onClick={() => onSelect(project)}
          aria-label={`View details for ${project.title}`}
          className="block w-full cursor-pointer text-left focus:outline-none"
        >
          <ProjectCover
            src={project.image}
            title={project.title}
            theme={project.visualTheme}
            assetsFolder={project.details.assetsFolder}
          />
        </button>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span
            className={cn(
              'rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase backdrop-blur-md',
              statusColors[project.completionStatus],
            )}
          >
            {project.completionStatus}
          </span>

          {project.featured ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-accent/45 bg-bg/80 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-accent-secondary uppercase backdrop-blur-md">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              Featured
            </span>
          ) : null}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-xs text-accent-secondary">{project.categoryLabel}</p>

        <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="cursor-pointer text-left transition-colors hover:text-accent-secondary focus:outline-none"
          >
            {project.title}
          </button>
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">
          {project.description}
        </p>

        {/* Technology Badges */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {visibleTech.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-1 font-mono text-[11px] text-foreground/85"
            >
              {tech}
            </span>
          ))}
          {extraCount > 0 ? (
            <span className="rounded-md border border-border-subtle bg-bg-elevated px-2 py-1 font-mono text-[11px] text-muted">
              +{extraCount}
            </span>
          ) : null}
        </div>

        {/* Action Row */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-white transition-all hover:bg-accent-secondary dark:text-[#0B0912]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            View Details
          </button>

          {hasGithub ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-elevated px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:text-accent-secondary"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="Add verified GitHub URL in src/data/projects.ts"
              className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-elevated/50 px-3 text-xs font-medium text-muted/75"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
            </button>
          )}

          {hasLive ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-border-strong bg-accent-soft px-3 text-xs font-medium text-accent-secondary transition-colors hover:bg-accent/20"
            >
              Live Demo
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  )
}
