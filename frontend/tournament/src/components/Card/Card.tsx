import type { ReactNode } from 'react'
import './Card.scss'

export interface CardProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'li' | 'form'
}

export function Card({ children, className = '', as: Tag = 'div' }: CardProps) {
  return <Tag className={`card ${className}`.trim()}>{children}</Tag>
}
