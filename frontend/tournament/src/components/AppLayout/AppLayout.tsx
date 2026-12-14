import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import './AppLayout.scss'

export interface NavItem {
  to: string
  label: string
  end?: boolean
}

export interface AppLayoutProps {
  brand: string
  navItems: NavItem[]
  userName: string
  isAdmin?: boolean
  onLogout: () => void
  children: ReactNode
}

export function AppLayout({
  brand,
  navItems,
  userName,
  isAdmin = false,
  onLogout,
  children,
}: AppLayoutProps) {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">{brand}</div>
        <nav className="app-header__nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{userName}</span>
          {isAdmin && <Badge variant="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={onLogout}>
            Déconnexion
          </Button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}
