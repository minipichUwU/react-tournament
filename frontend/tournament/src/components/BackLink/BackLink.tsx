import type { ReactNode } from 'react'
import { Link } from 'react-router'
import './BackLink.scss'

export interface BackLinkProps {
  to: string
  children: ReactNode
}

export function BackLink({ to, children }: BackLinkProps) {
  return (
    <Link to={to} className="back-link">
      {children}
    </Link>
  )
}
