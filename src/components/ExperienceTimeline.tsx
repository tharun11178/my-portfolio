import { motion } from 'motion/react'
import type { ExperienceItem } from '../data/types'
import { ExperienceCard } from './ExperienceCard'

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

export interface ExperienceTimelineProps {
  experiences: readonly ExperienceItem[]
}

export function ExperienceTimeline({ experiences }: ExperienceTimelineProps) {
  return (
    <div className="relative">
      {/* Vertical timeline line */}
      <div
        aria-hidden="true"
        className="absolute top-3 bottom-3 left-[15px] w-px bg-gradient-to-b from-accent/70 via-border-strong to-border-subtle sm:left-[19px]"
      />

      <ol className="space-y-8">
        {experiences.map((experience, idx) => (
          <motion.li
            key={experience.id}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_OUT_EXPO }}
            className="relative pl-10 sm:pl-14"
          >
            {/* Glowing timeline dot */}
            <span
              aria-hidden="true"
              className="absolute top-7 left-0 flex h-8 w-8 items-center justify-center rounded-full border border-border-strong bg-bg-elevated shadow-[0_0_20px_-4px_rgba(168,85,247,0.75)] sm:h-10 sm:w-10"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-accent sm:h-3 sm:w-3" />
            </span>

            <ExperienceCard experience={experience} />
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
