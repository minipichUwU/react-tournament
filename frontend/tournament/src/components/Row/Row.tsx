import type { ReactNode } from 'react'
import './Row.scss'

export interface RowProps {
  children: ReactNode
  justify?: 'start' | 'between'
  wrap?: boolean
  as?: 'div' | 'ul' | 'li'
  variant?: 'default' | 'entry-list'
}

export function Row({
  children,
  justify = 'start',
  wrap = false,
  as: Tag = 'div',
  variant = 'default',
}: RowProps) {
  const classes = [
    'row',
    justify === 'between' ? 'row--between' : '',
    wrap ? 'row--wrap' : '',
    variant === 'entry-list' ? 'entry-list' : '',
  ]
    .filter(Boolean)
    .join(' ')
  return <Tag className={classes}>{children}</Tag>
}
