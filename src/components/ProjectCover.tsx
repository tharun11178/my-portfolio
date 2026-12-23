import { Building2, HeartPulse, Network, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { ProjectVisualTheme } from '../data/types'
import { cn } from '../utils/cn'

export interface ProjectCoverProps {
  src?: string
  title: string
  theme: ProjectVisualTheme
  assetsFolder: string
  className?: string
}

const themeConfig: Record<
  ProjectVisualTheme,
  {
    gradient: string
    icon: typeof Network
    motif: string
  }
> = {
  federated: {
    gradient: 'from-violet-600/30 via-purple-900/25 to-bg-elevated',
    icon: Network,
    motif: 'Distributed Learning Preview',
  },
  healthcare: {
    gradient: 'from-fuchsia-600/25 via-purple-900/25 to-bg-elevated',
    icon: HeartPulse,
    motif: 'GenAI Assistant Preview',
  },
  wellness: {
    gradient: 'from-purple-500/28 via-indigo-900/25 to-bg-elevated',
    icon: Sparkles,
    motif: 'AI Recommendation Preview',
  },
  civic: {
    gradient: 'from-indigo-500/28 via-violet-900/25 to-bg-elevated',
    icon: Building2,
    motif: 'Civic Platform Preview',
  },
  default: {
    gradient: 'from-accent/25 via-card-hover to-bg-elevated',
    icon: Sparkles,
    motif: 'Project Preview',
  },
}

/**
 * Consistent 16:10 project cover. Uses the real screenshot when provided;
 * otherwise displays a clean, domain-themed placeholder (no unrelated stock photos).
 */
export function ProjectCover({
  src,
  title,
  theme,
  assetsFolder,
  className,
}: ProjectCoverProps) {
  const [imageError, setImageError] = useState(false)
  const hasImage = Boolean(src?.trim()) && !imageError
  const config = themeConfig[theme]
  const Icon = config.icon

  if (hasImage) {
    return (
      <div className={cn('relative aspect-[16/10] w-full overflow-hidden bg-bg-elevated', className)}>
        <img
          src={src}
          alt={`${title} screenshot`}
          loading="lazy"
          decoding="async"
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br p-5 text-center',
        config.gradient,
        className,
      )}
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Decorative concentric rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-40 w-40 rounded-full border border-accent/20 transition-transform duration-500 group-hover:scale-110"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-24 w-24 rounded-full border border-accent-secondary/25 transition-transform duration-500 group-hover:scale-105"
      />

      <div className="relative flex h-13 w-13 items-center justify-center rounded-2xl border border-border-strong bg-bg/70 text-accent-secondary shadow-[0_0_30px_-8px_rgba(168,85,247,0.65)] backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>

      <p className="relative mt-3 font-mono text-[11px] font-medium tracking-widest text-foreground/85 uppercase">
        {config.motif}
      </p>
      <p className="relative mt-1 max-w-[240px] truncate font-mono text-[10px] text-muted">
        Drop image in {assetsFolder}
      </p>
    </div>
  )
}
