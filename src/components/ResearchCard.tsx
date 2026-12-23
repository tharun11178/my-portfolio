import {
  ArrowUpRight,
  ChevronDown,
  FileText,
  FlaskConical,
  Layers,
  Target,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import type { ResearchItem, ResearchStatus } from '../data/types'
import { cn } from '../utils/cn'
import { Card } from './Card'

export interface ResearchCardProps {
  item: ResearchItem
}

const statusStyles: Record<ResearchStatus, string> = {
  'Research in progress': 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  'Manuscript completed': 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  Submitted: 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  Accepted: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300',
  Published: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
}

export function ResearchCard({ item }: ResearchCardProps) {
  const [expanded, setExpanded] = useState(true)
  const hasPdf = Boolean(item.paperPdfUrl?.trim())

  return (
    <Card variant="glass" className="relative overflow-hidden p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent-secondary via-accent to-violet-700"
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
            <FlaskConical className="h-5 w-5" aria-hidden="true" />
          </span>

          <div>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[11px] font-medium',
                statusStyles[item.status],
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
              {item.status}
            </span>

            <h3 className="mt-2.5 font-display text-xl font-bold text-foreground sm:text-2xl">
              {item.title}
            </h3>

            {item.publicationInfo ? (
              <p className="mt-1 text-xs text-muted sm:text-sm">
                {item.publicationInfo}
              </p>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-xl border border-border-subtle bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-card-hover sm:self-auto"
        >
          {expanded ? 'Hide Details' : 'View Details'}
          <ChevronDown
            className={cn('h-4 w-4 transition-transform duration-200', expanded && 'rotate-180')}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Abstract always visible */}
      <div className="mt-6 rounded-xl border border-border-subtle bg-bg-elevated/65 p-4 sm:p-5">
        <h4 className="mb-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
          Abstract
        </h4>
        <p className="text-sm leading-relaxed text-muted">{item.abstract}</p>
      </div>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border-subtle bg-bg-elevated/65 p-4">
                <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
                  <Target className="h-3.5 w-3.5" aria-hidden="true" />
                  Problem Statement
                </h4>
                <p className="text-sm leading-relaxed text-muted">{item.problemStatement}</p>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-elevated/65 p-4">
                <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Research Objectives
                </h4>
                <ul className="space-y-1.5 text-sm text-muted">
                  {item.objectives.map((objective) => (
                    <li key={objective} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-elevated/65 p-4">
                <h4 className="mb-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
                  Methodology
                </h4>
                <p className="text-sm leading-relaxed text-muted">{item.methodology}</p>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-elevated/65 p-4">
                <h4 className="mb-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
                  Proposed Improvements
                </h4>
                <p className="text-sm leading-relaxed text-muted">{item.proposedImprovements}</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-border-subtle bg-bg-elevated/65 p-4">
              <h4 className="mb-2 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
                Technologies Used
              </h4>
              {item.technologies.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {item.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-border-subtle bg-card px-2.5 py-1 font-mono text-xs text-foreground/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted">
                  Placeholder — add verified libraries, frameworks, and tools in{' '}
                  <code className="font-mono text-foreground/80">src/data/research.ts</code>.
                </p>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Footer: Paper PDF link */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
          <FileText className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
          Paper PDF: {hasPdf ? 'Available' : 'Not uploaded yet'}
        </span>

        {hasPdf ? (
          <a
            href={item.paperPdfUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-strong bg-accent-soft px-3 text-xs font-medium text-accent-secondary transition-colors hover:bg-accent/20"
          >
            View Paper PDF
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <span className="rounded-lg border border-border-subtle bg-bg-elevated/60 px-3 py-1 font-mono text-[11px] text-muted">
            Link pending verified manuscript
          </span>
        )}
      </div>
    </Card>
  )
}
