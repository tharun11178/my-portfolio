import { Mail } from 'lucide-react'
import { GITHUB_CONFIG } from '../config/github'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { cn } from '../utils/cn'
import { resolveProfile } from '../utils/portfolioMappers'

export function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn('h-4 w-4', className)}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn('h-4 w-4', className)}
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

export interface SocialLinksProps {
  className?: string
  showLabels?: boolean
  includeEmail?: boolean
}

/**
 * Configurable GitHub, LinkedIn, and Email links.
 * GitHub points to Tharun's personal profile (tharun11178).
 * LinkedIn and Email render clearly marked placeholders until configured.
 */
export function SocialLinks({
  className,
  showLabels = false,
  includeEmail = false,
}: SocialLinksProps) {
  const { data } = usePortfolioData()
  const profile = resolveProfile(data)
  const githubHref = profile.githubUrl.trim() || GITHUB_CONFIG.profileUrl
  const linkedinHref = profile.linkedinUrl.trim()
  const emailHref = profile.email.trim() ? `mailto:${profile.email.trim()}` : ''

  const items = [
    {
      id: 'github',
      label: 'GitHub',
      href: githubHref,
      external: true,
      icon: GitHubIcon,
      hint: `GitHub: ${GITHUB_CONFIG.profileUrl}`,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: linkedinHref,
      external: true,
      icon: LinkedInIcon,
      hint: 'Placeholder — configure linkedinUrl in src/data/profile.ts',
    },
    ...(includeEmail
      ? [
          {
            id: 'email',
            label: 'Email',
            href: emailHref,
            external: false,
            icon: Mail,
            hint: 'Placeholder — configure email in src/data/profile.ts',
          } as const,
        ]
      : []),
  ] as const

  return (
    <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
      {items.map(({ id, label, href, external, icon: Icon, hint }) => {
        const baseClasses = cn(
          'group inline-flex items-center justify-center gap-2 rounded-xl border transition-all duration-200',
          showLabels ? 'h-10 px-3.5 text-sm font-medium' : 'h-10 w-10',
        )

        if (href) {
          return (
            <a
              key={id}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noreferrer' : undefined}
              aria-label={label}
              title={hint}
              className={cn(
                baseClasses,
                'border-border-subtle bg-card/80 text-foreground hover:-translate-y-0.5 hover:border-border-strong hover:bg-accent-soft hover:text-accent-secondary',
              )}
            >
              <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
              {showLabels ? <span>{label}</span> : null}
            </a>
          )
        }

        return (
          <button
            key={id}
            type="button"
            disabled
            aria-label={`${label} (placeholder — not configured yet)`}
            title={hint}
            className={cn(
              baseClasses,
              'cursor-not-allowed border-border-subtle bg-card/50 text-muted/80',
            )}
          >
            <Icon className="h-4 w-4" />
            {showLabels ? <span>{label} (soon)</span> : null}
          </button>
        )
      })}
    </div>
  )
}
