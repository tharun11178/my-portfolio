import { ArrowDownRight, FolderGit2, GitBranch, Info } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import {
  Button,
  Card,
  ProjectCard,
  ProjectDetailModal,
  SectionHeading,
  SectionShell,
} from '../components'
import { GITHUB_CONFIG } from '../config/github'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { projectFilters } from '../data'
import type { ProjectCategoryId, ProjectItem } from '../data/types'
import { cn } from '../utils/cn'
import { resolveProjects } from '../utils/portfolioMappers'

type FilterId = 'all' | ProjectCategoryId

export function ProjectsSection() {
  const { data } = usePortfolioData()
  const projects = resolveProjects(data)
  const [activeFilter, setActiveFilter] = useState<FilterId>('all')
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return projects
    return projects.filter((project) => project.categories.includes(activeFilter))
  }, [activeFilter, projects])

  const getCountForFilter = (filterId: FilterId) => {
    if (filterId === 'all') return projects.length
    return projects.filter((project) => project.categories.includes(filterId)).length
  }

  return (
    <SectionShell id="projects">
      <SectionHeading
        eyebrow="04 · Projects"
        title="Projects Showcase"
        description="Selected project entries organized by domain. Click any project card to inspect its overview, architecture, technology stack, and verification status."
      />

      {/* Interactive Category Filters */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-border-subtle bg-bg-elevated/70 p-1.5"
        >
          {projectFilters.map((filter) => {
            const isActive = activeFilter === filter.id
            const count = getCountForFilter(filter.id)
            return (
              <button
                key={filter.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={cn(
                  'relative cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium transition-colors duration-200 sm:text-sm',
                  isActive ? 'text-foreground' : 'text-muted hover:text-foreground',
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="projects-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-border-strong bg-accent-soft"
                  />
                ) : null}
                <span>{filter.label}</span>
                <span className="ml-1.5 font-mono text-[11px] opacity-70">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Transparency notice */}
      <div className="mb-8 flex items-start gap-3 rounded-xl border border-border-strong bg-accent-soft/60 px-4 py-3 text-xs text-foreground/90 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-secondary" aria-hidden="true" />
        <p className="leading-relaxed">
          All project links, screenshots, metrics, and completed feature claims remain pending
          verification against your actual repositories. Edit details centrally in{' '}
          <code className="font-mono text-foreground">src/data/projects.ts</code>.
        </p>
      </div>

      {/* Dynamic Project Grid */}
      {filteredProjects.length === 0 ? (
        <Card variant="glass" className="py-12 text-center">
          <FolderGit2 className="mx-auto h-8 w-8 text-accent-secondary" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-foreground">
            No verified projects in this category yet
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
            Add real entries matching this category inside{' '}
            <code className="font-mono text-accent-secondary">src/data/projects.ts</code>.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveFilter('all')}
            className="mt-5"
          >
            Show All Projects
          </Button>
        </Card>
      ) : (
        <motion.div layout className="grid gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onSelect={setSelectedProject}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Pointer to Live GitHub Integration Section */}
      <Card variant="default" className="mt-10 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
              <GitBranch className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                Live GitHub Repositories &amp; Collaborative Attribution
              </h3>
              <p className="mt-1 text-sm text-muted">
                Browse live public repositories from{' '}
                <code className="font-mono text-accent-secondary">@{GITHUB_CONFIG.username}</code>{' '}
                and attributed group projects below.
              </p>
            </div>
          </div>

          <a
            href="#github"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg border border-border-strong bg-accent-soft px-3.5 text-xs font-medium text-accent-secondary transition-colors hover:bg-accent/20 sm:self-auto"
          >
            Explore GitHub Section
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </Card>

      {/* Accessible Project Detail Modal */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </SectionShell>
  )
}
