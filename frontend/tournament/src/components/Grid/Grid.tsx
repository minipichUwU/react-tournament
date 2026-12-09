import type { ReactNode } from 'react'
import './Grid.scss'

export interface GridProps {
  children: ReactNode
  columns: 2 | 3
  section?: boolean
}

export function Grid({ children, columns, section = false }: GridProps) {
  const classes = ['grid', `grid--${columns}`, section ? 'section' : ''].filter(Boolean).join(' ')
  return <div className={classes}>{children}</div>
}
