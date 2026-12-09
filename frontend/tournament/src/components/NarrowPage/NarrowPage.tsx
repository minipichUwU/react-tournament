import type { ReactNode } from 'react'
import './NarrowPage.scss'

export interface NarrowPageProps {
  children: ReactNode
}

export function NarrowPage({ children }: NarrowPageProps) {
  return <div className="narrow-page">{children}</div>
}
