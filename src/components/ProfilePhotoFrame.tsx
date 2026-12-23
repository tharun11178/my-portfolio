import { Camera, UserRound } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { cn } from '../utils/cn'

export interface ProfilePhotoFrameProps {
  src?: string
  name: string
  subtitle?: string
  className?: string
}

/**
 * Real-photo container with graceful editorial placeholder.
 * Never generates a fake portrait: displays the real image once `src` is provided.
 */
export function ProfilePhotoFrame({
  src,
  name,
  subtitle,
  className,
}: ProfilePhotoFrameProps) {
  const [imageError, setImageError] = useState(false)
  const hasValidPhoto = Boolean(src?.trim()) && !imageError

  return (
    <div className={cn('relative mx-auto w-full max-w-[340px] sm:max-w-[370px]', className)}>
      {/* Ambient aura behind the portrait frame */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.45, 0.72, 0.45], scale: [1, 1.04, 1] }}
        transition={{ duration: 7, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.25rem] bg-gradient-to-br from-accent/35 via-accent-secondary/20 to-violet-700/25 blur-2xl"
      />

      {/* Decorative subtle offset border frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 -z-10 rounded-[2rem] border border-border-strong/50"
      />

      <div className="glass relative overflow-hidden rounded-[1.75rem] p-2.5 shadow-[0_24px_60px_-24px_rgba(11,9,18,0.8)]">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.25rem] border border-border-subtle bg-gradient-to-b from-card-hover via-card to-bg-elevated">
          {hasValidPhoto ? (
            <img
              src={src}
              alt={`${name} — profile portrait`}
              loading="eager"
              decoding="async"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
              {/* Subtle reticle corners */}
              <span className="absolute top-4 left-4 h-5 w-5 border-t-2 border-l-2 border-accent/60" aria-hidden="true" />
              <span className="absolute top-4 right-4 h-5 w-5 border-t-2 border-r-2 border-accent/60" aria-hidden="true" />
              <span className="absolute bottom-4 left-4 h-5 w-5 border-b-2 border-l-2 border-accent/60" aria-hidden="true" />
              <span className="absolute bottom-4 right-4 h-5 w-5 border-b-2 border-r-2 border-accent/60" aria-hidden="true" />

              {/* Subtle grid overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 50% 35%, rgba(168,85,247,0.22), transparent 62%)',
                }}
              />

              <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-border-strong bg-accent-soft shadow-[0_0_40px_-10px_rgba(168,85,247,0.55)]">
                <UserRound className="h-11 w-11 text-accent-secondary" aria-hidden="true" />
                <span className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border border-border-strong bg-bg-elevated text-accent-secondary">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>

              <p className="relative mt-6 font-display text-lg font-semibold tracking-tight text-foreground">
                {name}
              </p>
              <p className="relative mt-1 font-mono text-[11px] tracking-widest text-accent-secondary uppercase">
                Profile Photo Placeholder
              </p>
              <p className="relative mt-3 max-w-[230px] text-xs leading-relaxed text-muted">
                Replace with your real photo in{' '}
                <code className="text-foreground/90">public/images/profile.jpg</code> and set{' '}
                <code className="text-foreground/90">avatarPath</code>.
              </p>
            </div>
          )}

          {/* Subtle bottom caption bar */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-border-subtle bg-bg/80 px-3.5 py-2 backdrop-blur-md">
            <span className="font-mono text-[11px] font-medium tracking-wider text-foreground uppercase">
              {name}
            </span>
            {subtitle ? (
              <span className="truncate pl-3 font-mono text-[10px] text-accent-secondary">
                {subtitle}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
