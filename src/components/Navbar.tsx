import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { navItems, profile } from '../data'
import type { SectionId } from '../data/types'
import { useScrolled } from '../hooks/useScrolled'
import type { Theme } from '../hooks/useTheme'
import { cn } from '../utils/cn'
import { ThemeToggle } from './ThemeToggle'

export interface NavbarProps {
  activeSection: SectionId
  theme: Theme
  onToggleTheme: () => void
}

export function Navbar({ activeSection, theme, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const scrolled = useScrolled(20)

  const handleNavClick = () => {
    setMobileOpen(false)
  }

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled
          ? 'glass border-x-0 border-t-0 py-3 shadow-[0_8px_32px_-12px_rgba(11,9,18,0.5)]'
          : 'border-b border-transparent bg-transparent py-5',
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#home"
          onClick={handleNavClick}
          className="group flex items-center gap-2.5 font-display text-lg font-bold tracking-[0.08em] text-foreground uppercase"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-strong bg-accent-soft font-mono text-sm font-semibold tracking-normal text-accent-secondary transition-transform duration-200 group-hover:scale-105 group-hover:shadow-[0_0_20px_-4px_rgba(168,85,247,0.7)]">
            T
          </span>
          <span>
            {profile.name.toUpperCase()}
            <span className="text-accent">.</span>
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-2xl border border-border-subtle bg-bg-elevated/55 p-1 backdrop-blur-md lg:flex"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'group relative rounded-xl px-3 py-1.5 text-sm font-medium transition-colors duration-200',
                  isActive ? 'text-foreground' : 'text-muted hover:text-foreground',
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-border-strong bg-accent-soft shadow-[0_0_16px_-6px_rgba(168,85,247,0.6)]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 bottom-1 h-px origin-left scale-x-0 bg-gradient-to-r from-accent-secondary to-accent transition-transform duration-200 group-hover:scale-x-100"
                  />
                )}
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-card text-foreground transition-colors hover:border-border-strong hover:bg-card-hover lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border-subtle bg-bg-elevated/95 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 sm:px-8">
              {navItems.map((item) => {
                const isActive = activeSection === item.id
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={handleNavClick}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      'rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'border border-border-strong bg-accent-soft text-foreground'
                        : 'text-muted hover:bg-card hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </a>
                )
              })}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
