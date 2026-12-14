import type { ReactNode } from 'react'
import '../Card/Card.scss'
import '../Text/Text.scss'
import './LoginLayout.scss'

export interface LoginLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  demo?: ReactNode
}

export function LoginLayout({ title, subtitle, children, demo }: LoginLayoutProps) {
  return (
    <div className="login">
      <div className="login__card card">
        <h1 className="login__title">{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
        {demo && <div className="login__demo">{demo}</div>}
      </div>
    </div>
  )
}
