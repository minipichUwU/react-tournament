import type { ReactNode } from 'react'
import './Text.scss'

export interface TextProps {
  children: ReactNode
  as?: 'p' | 'span' | 'div'
  muted?: boolean
  small?: boolean
  strong?: boolean
  num?: boolean
}

export function Text({
  children,
  as: Tag = 'span',
  muted = false,
  small = false,
  strong = false,
  num = false,
}: TextProps) {
  const classes = [
    muted ? 'muted' : '',
    small ? 'small' : '',
    strong ? 'strong' : '',
    num ? 'num' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return <Tag className={classes || undefined}>{children}</Tag>
}
