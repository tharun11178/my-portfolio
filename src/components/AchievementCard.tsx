import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Calendar,
  FileBadge2,
  Trophy,
} from 'lucide-react'
import type { AchievementCategory, AchievementItem, AchievementStatus } from '../data/types'
import { cn } from '../utils/cn'
import { Card } from './Card'

export interface AchievementCardProps {
  item: AchievementItem
}

const statusStyles: Record<AchievementStatus, string> = {
  Awarded: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  Completed: 'border-accent/45 bg-accent-soft text-accent-secondary',
  Shortlisted: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300',
  Participated: 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  Registered: 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  'Verification Pending': 'border-border-subtle bg-bg-elevated text-muted',
}

const categoryIcons: Record<AchievementCategory, typeof Trophy> = {
  Hackathon: Trophy,
  Datathon: Award,
  Symposium: FileBadge2,
  Event: Award,
  Certification: BadgeCheck,
  Competition: Trophy,
}

export function AchievementCard({ item }: AchievementCardProps) {
  const Icon = categoryIcons[item.category]
  const hasCert = Boolean(item.certificateUrl?.trim())

  return (
    <Card
      variant="interactive"
      className="group flex h-full flex-col p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary transition-transform duration-200 group-hover:scale-105">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        <span
          className={cn(
            'rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase',
            statusStyles[item.status],
          )}
        >
          {item.status}
        </span>
      </div>

      <p className="mt-4 font-mono text-[11px] tracking-wider text-accent-secondary uppercase">
        {item.category}
      </p>

      <h3 className="mt-1 font-display text-lg font-semibold text-foreground">
        {item.title}
      </h3>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        <span>{item.organization?.trim() || 'Organization pending'}</span>
        {item.date?.trim() ? (
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" aria-hidden="true" />
            {item.date}
          </span>
        ) : (
          <span>Date pending</span>
        )}
      </div>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
        {item.description}
      </p>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-border-subtle pt-4">
        {hasCert ? (
          <a
            href={item.certificateUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent-secondary transition-colors hover:text-foreground"
          >
            View Certificate / Proof
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <span className="font-mono text-[11px] text-muted">
            Proof / certificate pending
          </span>
        )}
      </div>
    </Card>
  )
}
