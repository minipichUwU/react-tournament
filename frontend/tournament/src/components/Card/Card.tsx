import type { ReactNode } from 'react'
import { Link } from 'react-router'
import './Card.scss'

export interface CardProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'li' | 'form'
  interactive?: boolean
  to?: string
}

export function Card({ children, className = '', as: Tag = 'div', interactive = false, to }: CardProps) {
  const classes = `card${interactive || to ? ' card--link' : ''} ${className}`.trim()
  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }
  return <Tag className={classes}>{children}</Tag>
}
