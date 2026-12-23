import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../utils/cn'

export type CardVariant = 'default' | 'glass' | 'interactive'

const variantStyles: Record<CardVariant, string> = {
  default: 'bg-card border border-border-subtle',
  glass: 'glass',
  interactive:
    'bg-card border border-border-subtle transition-all duration-300 hover:bg-card-hover hover:border-border-strong hover:-translate-y-0.5 hover:shadow-[0_12px_40px_-16px_rgba(168,85,247,0.35)]',
}

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  children: ReactNode
}

export function Card({ variant = 'default', className, children, ...props }: CardProps) {
  return (
    <div
      className={cn('rounded-2xl p-6', variantStyles[variant], className)}
      {...props}
    >
      {children}
    </div>
  )
}
