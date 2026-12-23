import { Compass } from 'lucide-react'
import { motion } from 'motion/react'
import type { JourneyMilestone } from '../data/types'
import { cn } from '../utils/cn'

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

export interface JourneyTimelineProps {
  milestones: readonly JourneyMilestone[]
  className?: string
}

export function JourneyTimeline({ milestones, className }: JourneyTimelineProps) {
  return (
    <div className={cn('relative', className)}>
      {/* Vertical timeline spine */}
      <div
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-[19px] w-px bg-gradient-to-b from-accent/60 via-border-strong to-border-subtle sm:left-[23px]"
      />

      <ol className="space-y-6">
        {milestones.map((milestone, idx) => (
          <motion.li
            key={milestone.id}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25), ease: EASE_OUT_EXPO }}
            className="relative pl-14 sm:pl-16"
          >
            {/* Node */}
            <span
              aria-hidden="true"
              className="absolute top-4 left-0 flex h-10 w-10 items-center justify-center rounded-xl border border-border-strong bg-card font-mono text-xs font-semibold text-accent-secondary shadow-[0_0_20px_-6px_rgba(168,85,247,0.55)] sm:h-12 sm:w-12"
            >
              {milestone.step}
            </span>

            <div className="group rounded-2xl border border-border-subtle bg-card/85 p-5 transition-all duration-250 hover:-translate-y-0.5 hover:border-border-strong hover:bg-card-hover sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 font-display text-base font-semibold text-foreground sm:text-lg">
                  <Compass
                    className="h-4 w-4 shrink-0 text-accent-secondary transition-transform duration-200 group-hover:rotate-12"
                    aria-hidden="true"
                  />
                  {milestone.title}
                </h4>
                {milestone.period ? (
                  <span className="rounded-md border border-border-strong bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent-secondary">
                    {milestone.period}
                  </span>
                ) : milestone.status ? (
                  <span className="rounded-md border border-border-strong bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent-secondary">
                    {milestone.status}
                  </span>
                ) : (
                  <span className="rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-0.5 font-mono text-[11px] text-muted">
                    Undated milestone
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                {milestone.description}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
