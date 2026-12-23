import {
  BarChart3,
  BrainCircuit,
  Code2,
  Database,
  Info,
  Layout,
  Server,
  Wrench,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Card, SectionHeading, SectionShell } from '../components'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { skillLevels } from '../data'
import { resolveSkillCategories } from '../utils/portfolioMappers'
import type { SkillCategoryIconKey, SkillLevel } from '../data/types'
import { cn } from '../utils/cn'

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

type FilterValue = 'all' | Exclude<SkillLevel, 'unassigned'>

const categoryIcons: Record<SkillCategoryIconKey, typeof Code2> = {
  code: Code2,
  brain: BrainCircuit,
  chart: BarChart3,
  layout: Layout,
  server: Server,
  database: Database,
  wrench: Wrench,
}

const levelBadgeStyles: Record<SkillLevel, string> = {
  comfortable:
    'border-accent/45 bg-accent-soft text-accent-secondary',
  familiar:
    'border-violet-500/35 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  learning:
    'border-fuchsia-500/35 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300',
  unassigned:
    'border-border-subtle bg-bg-elevated/80 text-muted',
}

const levelLabelMap: Record<SkillLevel, string> = {
  comfortable: 'Comfortable using',
  familiar: 'Familiar with',
  learning: 'Currently learning',
  unassigned: 'Level pending',
}

export function SkillsSection() {
  const { data } = usePortfolioData()
  const skillCategories = resolveSkillCategories(data)
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all')

  const totalSkills = useMemo(
    () => skillCategories.reduce((sum, cat) => sum + cat.skills.length, 0),
    [skillCategories],
  )

  const unassignedCount = useMemo(
    () =>
      skillCategories.reduce(
        (sum, cat) => sum + cat.skills.filter((s) => s.level === 'unassigned').length,
        0,
      ),
    [skillCategories],
  )

  const filteredCategories = useMemo(() => {
    if (activeFilter === 'all') return skillCategories
    return skillCategories
      .map((cat) => ({
        ...cat,
        skills: cat.skills.filter((skill) => skill.level === activeFilter),
      }))
      .filter((cat) => cat.skills.length > 0)
  }, [activeFilter, skillCategories])

  const filterTabs: readonly { id: FilterValue; label: string }[] = [
    { id: 'all', label: `All (${totalSkills})` },
    ...skillLevels.map((lvl) => ({
      id: lvl.id as FilterValue,
      label: lvl.label,
    })),
  ]

  return (
    <SectionShell id="skills">
      <SectionHeading
        eyebrow="02 · Technical Skills"
        title="Technical Skills"
        description="Organized across seven core disciplines using qualitative skill levels instead of arbitrary percentage bars."
      />

      {/* Skill Level Legend */}
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        {skillLevels.map((lvl) => (
          <div
            key={lvl.id}
            className="rounded-xl border border-border-subtle bg-card/70 px-4 py-3"
          >
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'h-2 w-2 rounded-full',
                  lvl.id === 'comfortable'
                    ? 'bg-accent'
                    : lvl.id === 'familiar'
                      ? 'bg-violet-400'
                      : 'bg-fuchsia-400',
                )}
              />
              <span className="text-sm font-semibold text-foreground">{lvl.label}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted">{lvl.description}</p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter skills by level"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-border-subtle bg-bg-elevated/70 p-1.5"
        >
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={cn(
                  'relative cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium transition-colors duration-200 sm:text-sm',
                  isActive ? 'text-foreground' : 'text-muted hover:text-foreground',
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="skills-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-border-strong bg-accent-soft"
                  />
                ) : null}
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Helpful honest notice while levels are unassigned */}
      {unassignedCount === totalSkills ? (
        <div className="mb-8 flex items-start gap-3 rounded-xl border border-border-strong bg-accent-soft/60 px-4 py-3 text-xs text-foreground/90 sm:text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-secondary" aria-hidden="true" />
          <p className="leading-relaxed">
            Proficiency levels are intentionally left unassigned until you confirm each tool.
            Assign <code className="font-mono text-accent-secondary">&apos;comfortable&apos;</code>,{' '}
            <code className="font-mono text-accent-secondary">&apos;familiar&apos;</code>, or{' '}
            <code className="font-mono text-accent-secondary">&apos;learning&apos;</code> in{' '}
            <code className="font-mono text-foreground">src/data/skills.ts</code>.
          </p>
        </div>
      ) : null}

      {/* Category Cards */}
      {filteredCategories.length === 0 ? (
        <Card variant="glass" className="py-12 text-center">
          <p className="text-base font-medium text-foreground">
            No technologies are assigned to &ldquo;{levelLabelMap[activeFilter as SkillLevel]}&rdquo; yet.
          </p>
          <p className="mt-2 text-sm text-muted">
            Update each item&apos;s <code className="font-mono text-accent-secondary">level</code> in{' '}
            <code className="font-mono text-foreground">src/data/skills.ts</code> to categorize them here.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category, idx) => {
            const Icon = categoryIcons[category.icon]
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min(idx * 0.045, 0.25),
                  ease: EASE_OUT_EXPO,
                }}
                className="h-full"
              >
                <Card
                  variant="interactive"
                  className="group relative flex h-full flex-col overflow-hidden p-6"
                >
                  {/* Subtle top purple accent line on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <div className="flex items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-foreground sm:text-lg">
                        {category.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {category.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-border-subtle pt-4">
                    {category.skills.map((skill) => (
                      <span
                        key={skill.name}
                        title={`Level: ${levelLabelMap[skill.level]}`}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                          levelBadgeStyles[skill.level],
                        )}
                      >
                        <span className="text-foreground">{skill.name}</span>
                        {skill.level !== 'unassigned' ? (
                          <span className="font-mono text-[10px] opacity-80">
                            · {skill.level === 'comfortable' ? 'Comfortable' : skill.level === 'familiar' ? 'Familiar' : 'Learning'}
                          </span>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}
