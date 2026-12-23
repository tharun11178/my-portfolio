import { Moon, Sun } from 'lucide-react'
import { motion } from 'motion/react'
import type { Theme } from '../hooks/useTheme'
import { cn } from '../utils/cn'

export interface ThemeToggleProps {
  theme: Theme
  onToggle: () => void
  className?: string
}

export function ThemeToggle({ theme, onToggle, className }: ThemeToggleProps) {
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-card text-foreground transition-colors duration-200 hover:border-border-strong hover:bg-card-hover cursor-pointer',
        className,
      )}
    >
      <motion.span
        key={theme}
        initial={{ scale: 0.65, rotate: -30, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex items-center justify-center"
      >
        {isDark ? <Sun className="h-4 w-4 text-accent-secondary" /> : <Moon className="h-4 w-4 text-accent" />}
      </motion.span>
    </button>
  )
}
