import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../App'
import { mockApi, type ApiError } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { Badge } from '../components/Badge/Badge'
import { Button } from '../components/Button/Button'
import { Field } from '../components/Field/Field'
import { LoginLayout } from '../components/LoginLayout/LoginLayout'
import { Stack } from '../components/Stack/Stack'
import { Table } from '../components/Table/Table'
import { Text } from '../components/Text/Text'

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
    <LoginLayout
      title="Tournoi de baby-foot"
      subtitle="Tableaux et classement Elo"
      demo={
        <>
          <h2>Comptes de démonstration</h2>
          <Table compact>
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
                    {a.note && <Text as="div" muted small>{a.note}</Text>}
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
          </Table>
          <Text as="p" muted small>Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
        </>
      }
    >
      {error && <Alert>{error}</Alert>}

      <Stack as="form" onSubmit={onSubmit}>
        <Field label="Email">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </Field>
        <Field label="Mot de passe">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </Button>
      </Stack>
    </LoginLayout>
  )
}
