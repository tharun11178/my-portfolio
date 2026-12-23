import { Info } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { AchievementCard, Button, Card, SectionHeading, SectionShell } from '../components'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { achievementStatuses } from '../data'
import type { AchievementStatus } from '../data/types'
import { cn } from '../utils/cn'
import { resolveAchievements } from '../utils/portfolioMappers'

type FilterValue = 'all' | AchievementStatus

export function AchievementsSection() {
  const { data } = usePortfolioData()
  const achievements = resolveAchievements(data)
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all')

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return achievements
    return achievements.filter((item) => item.status === activeFilter)
  }, [activeFilter, achievements])

  const getCount = (status: FilterValue) => {
    if (status === 'all') return achievements.length
    return achievements.filter((item) => item.status === status).length
  }

  return (
    <SectionShell id="achievements">
      <SectionHeading
        eyebrow="06 · Achievements & Hackathons"
        title="Achievements, Hackathons & Certifications"
        description="Structured tracking across hackathons, datathons, symposiums, events, and certifications with accurate status distinctions."
      />

      <div className="mb-8 flex items-start gap-3 rounded-xl border border-border-strong bg-accent-soft/60 px-4 py-3 text-xs text-foreground/90 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-secondary" aria-hidden="true" />
        <p className="leading-relaxed">
          Registrations and pending entries are never presented as awards or completed
          achievements. Update verified statuses and certificate links (stored in{' '}
          <code className="font-mono text-foreground">public/certificates/</code>) inside{' '}
          <code className="font-mono text-foreground">src/data/achievements.ts</code>.
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="mb-8">
        <div
          role="tablist"
          aria-label="Filter achievements by status"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-border-subtle bg-bg-elevated/70 p-1.5"
        >
          {(['all', ...achievementStatuses] as const).map((status) => {
            const isActive = activeFilter === status
            const label = status === 'all' ? 'All' : status
            return (
              <button
                key={status}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveFilter(status)}
                className={cn(
                  'relative cursor-pointer rounded-xl px-3 py-1.5 text-xs font-medium transition-colors duration-200',
                  isActive ? 'text-foreground' : 'text-muted hover:text-foreground',
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="achievements-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-border-strong bg-accent-soft"
                  />
                ) : null}
                <span>{label}</span>
                <span className="ml-1 font-mono text-[10px] opacity-70">{getCount(status)}</span>
              </button>
            )
          })}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <Card variant="glass" className="py-12 text-center">
          <p className="text-base font-medium text-foreground">
            No entries with status &ldquo;{activeFilter}&rdquo; yet.
          </p>
          <p className="mt-1.5 text-sm text-muted">
            Add or update verified entries in{' '}
            <code className="font-mono text-accent-secondary">src/data/achievements.ts</code>.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveFilter('all')}
            className="mt-5"
          >
            Show All Entries
          </Button>
        </Card>
      ) : (
        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
                className="h-full"
              >
                <AchievementCard item={item} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </SectionShell>
  )
}
