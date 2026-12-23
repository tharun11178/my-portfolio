import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Target,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { ProjectItem } from '../data/types'
import { ProjectCover } from './ProjectCover'
import { GitHubIcon } from './SocialLinks'

export interface ProjectDetailModalProps {
  project: ProjectItem | null
  onClose: () => void
}

function DetailBlock({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Target
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-elevated/65 p-4 sm:p-5">
      <h4 className="mb-2 flex items-center gap-2 font-display text-sm font-semibold tracking-wide text-foreground uppercase">
        <Icon className="h-4 w-4 shrink-0 text-accent-secondary" aria-hidden="true" />
        {title}
      </h4>
      <div className="text-sm leading-relaxed text-muted">{children}</div>
    </div>
  )
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!project) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    dialogRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [project, onClose])

  return (
    <AnimatePresence>
      {project ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`modal-title-${project.id}`}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
          />

          {/* Dialog panel */}
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-bg-elevated shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)] focus:outline-none"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle px-5 py-4 sm:px-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-accent-secondary">
                    {project.categoryLabel}
                  </span>
                  <span className="rounded-md border border-border-strong bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-medium text-accent-secondary uppercase">
                    {project.completionStatus}
                  </span>
                </div>
                <h3
                  id={`modal-title-${project.id}`}
                  className="mt-1.5 font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl"
                >
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-card text-foreground transition-colors hover:border-border-strong hover:bg-card-hover"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              <div className="space-y-6">
                {/* Disclaimer banner when applicable */}
                {project.details.disclaimer ? (
                  <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 sm:text-sm dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <p>{project.details.disclaimer}</p>
                  </div>
                ) : null}

                {/* Cover Preview */}
                <div className="overflow-hidden rounded-xl border border-border-subtle">
                  <ProjectCover
                    src={project.image}
                    title={project.title}
                    theme={project.visualTheme}
                    assetsFolder={project.details.assetsFolder}
                    className="max-h-[260px]"
                  />
                </div>

                {/* 1. Overview */}
                <DetailBlock icon={Lightbulb} title="1. Project Overview">
                  <p>{project.details.overview}</p>
                </DetailBlock>

                {/* 2 & 3. Problem / Solution */}
                <div className="grid gap-4 md:grid-cols-2">
                  <DetailBlock icon={Target} title="2. Problem Statement">
                    <p>{project.details.problemStatement}</p>
                  </DetailBlock>

                  <DetailBlock icon={CheckCircle2} title="3. Proposed Solution">
                    <p>{project.details.proposedSolution}</p>
                  </DetailBlock>
                </div>

                {/* 4. Architecture (+ optional workflow steps) */}
                <DetailBlock icon={Layers} title="4. Architecture & Workflow">
                  <p>{project.details.architecture}</p>
                  {project.details.workflowSteps && project.details.workflowSteps.length > 0 ? (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {project.details.workflowSteps.map((step, idx) => (
                        <div
                          key={step.label}
                          className="rounded-lg border border-border-subtle bg-card p-3"
                        >
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-accent-secondary uppercase">
                            Step 0{idx + 1}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-foreground">{step.label}</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-muted">
                            {step.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </DetailBlock>

                {/* 5. Technologies Used */}
                <DetailBlock icon={Cpu} title="5. Technologies Used">
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-border-strong bg-accent-soft px-2.5 py-1 font-mono text-xs text-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  {project.details.technologiesNote ? (
                    <p className="mt-3 text-xs text-muted">{project.details.technologiesNote}</p>
                  ) : null}
                </DetailBlock>

                {/* 6. Implementation Details */}
                <DetailBlock icon={Wrench} title="6. Implementation Details">
                  <p>{project.details.implementationDetails}</p>
                </DetailBlock>

                {/* 7. Key Features */}
                <DetailBlock icon={CheckCircle2} title="7. Key Features">
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {project.details.keyFeatures.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </DetailBlock>

                {/* 8. Screenshots */}
                <DetailBlock icon={ImageIcon} title="8. Screenshots">
                  {project.screenshots && project.screenshots.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {project.screenshots.map((shot) => (
                        <figure
                          key={shot.src}
                          className="overflow-hidden rounded-lg border border-border-subtle bg-card"
                        >
                          <img
                            src={shot.src}
                            alt={shot.caption}
                            loading="lazy"
                            className="aspect-[16/10] w-full object-cover"
                          />
                          <figcaption className="px-3 py-2 text-xs text-muted">
                            {shot.caption}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border-strong bg-card/60 px-4 py-6 text-center">
                      <ImageIcon
                        className="mx-auto h-6 w-6 text-accent-secondary"
                        aria-hidden="true"
                      />
                      <p className="mt-2 text-xs font-medium text-foreground">
                        No screenshots added yet
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Place verified screenshots in{' '}
                        <code className="font-mono text-accent-secondary">
                          {project.details.assetsFolder}
                        </code>{' '}
                        and register them in <code className="font-mono">src/data/projects.ts</code>.
                      </p>
                    </div>
                  )}
                </DetailBlock>

                {/* 9 & 10. Challenges & Outcomes */}
                <div className="grid gap-4 md:grid-cols-2">
                  <DetailBlock icon={AlertTriangle} title="9. Challenges Faced">
                    <p>{project.details.challengesFaced}</p>
                  </DetailBlock>

                  <DetailBlock icon={TrendingUp} title="10. Results & Outcomes">
                    <p>{project.details.resultsAndOutcomes}</p>
                  </DetailBlock>
                </div>
              </div>
            </div>

            {/* Footer Actions (11 & 12: GitHub & Live Demo) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-card/70 px-5 py-4 sm:px-7">
              <div className="flex flex-wrap items-center gap-2.5">
                {project.githubUrl?.trim() ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-secondary dark:text-[#0B0912]"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    GitHub Repository
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-xl border border-border-subtle bg-bg-elevated px-4 text-sm font-medium text-muted"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    GitHub link pending
                  </button>
                )}

                {project.liveUrl?.trim() ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-strong bg-accent-soft px-4 text-sm font-medium text-accent-secondary transition-colors hover:bg-accent/20"
                  >
                    Live Demo
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-xs text-muted">Live demo: not deployed / link pending</span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-bg-elevated px-4 text-sm font-medium text-foreground transition-colors hover:border-border-strong"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}
