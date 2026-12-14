import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout, type NavItem } from './components/AppLayout/AppLayout'
import { mockApi, type UserDto } from './mocks/api'
import LoginPage from './pages/LoginPage'
import MyMatchesPage from './pages/MyMatchesPage'
import PlayerPage from './pages/PlayerPage'
import RankingPage from './pages/RankingPage'
import TournamentPage from './pages/TournamentPage'
import TournamentsPage from './pages/TournamentsPage'
import UsersPage from './pages/UsersPage'

// Utilisateur connecté : gardé en mémoire (état React), jamais dans localStorage.
interface AuthContextValue {
  user: UserDto | null
  login: (user: UserDto) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}

function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const isAdmin = user.role === 'ADMIN'
  const navItems: NavItem[] = [
    { to: '/', label: 'Tournois', end: true },
    { to: '/matches', label: 'Mes matchs' },
    { to: '/ranking', label: 'Classement' },
    ...(isAdmin ? [{ to: '/users', label: 'Utilisateurs' }] : []),
  ]
  return (
    <AppLayout
      brand="Tournoi de baby-foot"
      navItems={navItems}
      userName={user.displayName}
      isAdmin={isAdmin}
      onLogout={logout}
    >
      {children}
    </AppLayout>
  )
}

export default function App() {
  const [user, setUser] = useState<UserDto | null>(null)

  useEffect(() => {
    mockApi.setOnUnauthorized(() => setUser(null))
    return () => mockApi.setOnUnauthorized(null)
  }, [])
  const value: AuthContextValue = {
    user,
    login: setUser,
    logout: () => {
      mockApi.logout()
      setUser(null)
    },
  }
  return (
    <AuthContext.Provider value={value}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
            <Route path="/" element={<RequireAuth><TournamentsPage /></RequireAuth>} />
            <Route path="/tournaments/:id" element={<RequireAuth><TournamentPage /></RequireAuth>} />
            <Route path="/matches" element={<RequireAuth><MyMatchesPage /></RequireAuth>} />
            <Route path="/ranking" element={<RequireAuth><RankingPage /></RequireAuth>} />
            <Route path="/players/:id" element={<RequireAuth><PlayerPage /></RequireAuth>} />
            <Route path="/users" element={<RequireAuth admin><UsersPage /></RequireAuth>} />
            <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}
