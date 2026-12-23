import { Mail } from 'lucide-react'
import { navItems, profile } from '../data'
import { SocialLinks } from './SocialLinks'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border-subtle bg-bg-elevated/60">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <a
              href="#home"
              className="font-display text-lg font-bold tracking-[0.08em] text-foreground uppercase"
            >
              {profile.name.toUpperCase()}
              <span className="text-accent">.</span>
            </a>
            <p className="mt-1.5 text-sm text-muted">{profile.headline}</p>
            <p className="mt-1 text-xs text-muted">
              {profile.degree} &middot; {profile.institution} ({profile.graduationYear})
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="transition-colors hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-border-subtle pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {profile.name}. Built with React, TypeScript, Tailwind CSS &amp;
            Motion.
          </p>

          <div className="flex items-center gap-3">
            <SocialLinks />
            {profile.email ? (
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-card/80 px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:text-accent-secondary"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  )
}
