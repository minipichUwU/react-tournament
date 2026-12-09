import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../App'
import { mockApi, type ApiError } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { Badge } from '../components/Badge/Badge'
import { Button } from '../components/Button/Button'
import { Card } from '../components/Card/Card'
import { Field } from '../components/Field/Field'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const accounts = mockApi.demoAccounts()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await mockApi.login(email, password)
      login(res.user)
      navigate('/', { replace: true })
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <Card className="login__card">
        <h1 className="login__title">Tournoi de baby-foot</h1>
        <p className="muted">Tableaux et classement Elo</p>

        {error && <Alert>{error}</Alert>}

        <form className="stack" onSubmit={onSubmit}>
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </Button>
        </form>

        <div className="login__demo">
          <h2>Comptes de démonstration</h2>
          <table className="table table--compact">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Mot de passe</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.email}>
                  <td>
                    {a.displayName}
                    {a.role === 'ADMIN' && <Badge variant="accent">admin</Badge>}
                    {a.note && <div className="muted small">{a.note}</div>}
                  </td>
                  <td>{a.email}</td>
                  <td>
                    <code>{a.password}</code>
                  </td>
                  <td>
                    <Button
                      type="button"
                      variant="ghost"
                      size="small"
                      onClick={() => {
                        setEmail(a.email)
                        setPassword(a.password)
                      }}
                    >
                      Utiliser
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</p>
        </div>
      </Card>
    </div>
  )
}
