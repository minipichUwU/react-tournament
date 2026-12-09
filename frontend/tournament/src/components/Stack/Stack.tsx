import type { FormEventHandler, ReactNode } from 'react'
import './Stack.scss'

export interface StackProps {
  children: ReactNode
  gap?: 'default' | 'small'
  as?: 'div' | 'ul' | 'form'
  onSubmit?: FormEventHandler<HTMLFormElement>
}

export function Stack({ children, gap = 'default', as = 'div', onSubmit }: StackProps) {
  const className = gap === 'small' ? 'stack stack--small' : 'stack'
  if (as === 'form') {
    return (
      <form className={className} onSubmit={onSubmit}>
        {children}
      </form>
    )
  }
  const Tag = as
  return <Tag className={className}>{children}</Tag>
}
