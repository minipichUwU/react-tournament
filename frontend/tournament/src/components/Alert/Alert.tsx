import type { ReactNode } from 'react'
import './Alert.scss'

export interface AlertProps {
  variant?: 'error' | 'success'
  children: ReactNode
  className?: string
}

export function Alert({ variant = 'error', children, className = '' }: AlertProps) {
  return <div className={`alert alert--${variant} ${className}`.trim()}>{children}</div>
}
