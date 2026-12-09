import type { ReactNode } from 'react'
import './Table.scss'

export interface TableProps {
  children: ReactNode
  compact?: boolean
}

export function Table({ children, compact = false }: TableProps) {
  return <table className={compact ? 'table table--compact' : 'table'}>{children}</table>
}
