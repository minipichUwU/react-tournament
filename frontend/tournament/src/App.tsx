import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router'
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
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">Tournoi de baby-foot</div>
        <nav className="app-header__nav">
          <NavLink to="/" end>Tournois</NavLink>
          <NavLink to="/matches">Mes matchs</NavLink>
          <NavLink to="/ranking">Classement</NavLink>
          {user.role === 'ADMIN' && <NavLink to="/users">Utilisateurs</NavLink>}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{user.displayName}</span>
          {user.role === 'ADMIN' && <span className="badge badge--accent">admin</span>}
          <button className="btn btn--ghost btn--small" onClick={logout}>Déconnexion</button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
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
