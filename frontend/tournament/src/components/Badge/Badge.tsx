import type { ReactNode } from 'react'
import './Badge.scss'

export type BadgeVariant = 'default' | 'accent' | 'info' | 'success' | 'danger'

export interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}

export function Badge({ variant = 'default', children, className = '' }: BadgeProps) {
  const classes = ['badge', variant !== 'default' ? `badge--${variant}` : '', className]
    .filter(Boolean)
    .join(' ')
  return <span className={classes}>{children}</span>
}
