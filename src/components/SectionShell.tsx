import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import type { SectionId } from '../data/types'
import { cn } from '../utils/cn'

export interface SectionShellProps {
  id: SectionId
  className?: string
  children: ReactNode
}

export function SectionShell({ id, className, children }: SectionShellProps) {
  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-20 border-t border-border-subtle py-20 sm:py-24',
        className,
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-6xl px-5 sm:px-8"
      >
        {children}
      </motion.div>
    </section>
  )
}
