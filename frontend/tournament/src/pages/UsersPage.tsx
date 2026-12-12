import { useEffect, useState, type FormEvent } from 'react'
import { mockApi, type ApiError, type CreateUserRequest, type Role, type UserDto } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { Badge } from '../components/Badge/Badge'
import { Button } from '../components/Button/Button'
import { Card } from '../components/Card/Card'
import { Field } from '../components/Field/Field'
import { Grid } from '../components/Grid/Grid'
import { PageHeader } from '../components/PageHeader/PageHeader'
import { Row } from '../components/Row/Row'
import { Stack } from '../components/Stack/Stack'
import { StatusMessage } from '../components/StatusMessage/StatusMessage'

const EMPTY_CREATE: CreateUserRequest = { email: '', password: '', displayName: '', role: 'USER' }

export default function UsersPage() {
  const [users, setUsers] = useState<UserDto[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [createForm, setCreateForm] = useState<CreateUserRequest>(EMPTY_CREATE)
  const [editing, setEditing] = useState<UserDto | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    setLoading(true)
    mockApi
      .listUsers()
      .then((page) => setUsers(page.content))
      .catch((e: ApiError) => setError(e.message))
      .finally(() => setLoading(false))
  }, [reload])

  async function onCreate(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setFeedback(null)
    try {
      await mockApi.createUser(createForm)
      setCreateForm(EMPTY_CREATE)
      setFeedback('Utilisateur créé.')
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    } finally {
      setBusy(false)
    }
  }

  async function onUpdate(event: FormEvent) {
    event.preventDefault()
    if (!editing) return
    setBusy(true)
    setError(null)
    setFeedback(null)
    try {
      await mockApi.updateUser(editing.id, {
        email: editing.email,
        displayName: editing.displayName,
        role: editing.role,
        enabled: editing.enabled,
      })
      setEditing(null)
      setFeedback('Utilisateur mis à jour.')
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    } finally {
      setBusy(false)
    }
  }

  async function onDelete(u: UserDto) {
    setBusy(true)
    setError(null)
    setFeedback(null)
    try {
      await mockApi.deleteUser(u.id)
      setFeedback(`Utilisateur ${u.displayName} supprimé.`)
      setReload((n) => n + 1)
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader title="Utilisateurs" subtitle="Gestion des comptes (administrateur)." />
      {error && <Alert>{error}</Alert>}
      {feedback && <Alert variant="success">{feedback}</Alert>}
      <Grid columns={2}>
        <Stack>
          {loading || !users ? (
            <StatusMessage type="loading" message="Chargement…" />
          ) : users.length === 0 ? (
            <StatusMessage type="empty" message="Aucun utilisateur." />
          ) : (
            users.map((u) => (
              <Card key={u.id}>
                <Row justify="between">
                  <div>
                    <strong>{u.displayName}</strong>{' '}
                    {u.role === 'ADMIN' && <Badge variant="accent">admin</Badge>}
                    {!u.enabled && <Badge variant="danger">désactivé</Badge>}
                    <div>{u.email}</div>
                  </div>
                  <Row>
                    <Button size="small" variant="ghost" disabled={busy} onClick={() => setEditing(u)}>
                      Modifier
                    </Button>
                    <Button size="small" variant="danger" disabled={busy} onClick={() => onDelete(u)}>
                      Supprimer
                    </Button>
                  </Row>
                </Row>
              </Card>
            ))
          )}
        </Stack>

        {editing ? (
          <Card>
            <Stack as="form" onSubmit={onUpdate}>
              <h2>Modifier {editing.email}</h2>
              <Field label="Email">
                <input
                  type="email"
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  required
                />
              </Field>
              <Field label="Nom affiché">
                <input
                  value={editing.displayName}
                  onChange={(e) => setEditing({ ...editing, displayName: e.target.value })}
                  required
                />
              </Field>
              <Field label="Rôle">
                <select
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value as Role })}
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </Field>
              <Field label="Statut">
                <select
                  value={editing.enabled ? 'true' : 'false'}
                  onChange={(e) => setEditing({ ...editing, enabled: e.target.value === 'true' })}
                >
                  <option value="true">Actif</option>
                  <option value="false">Désactivé</option>
                </select>
              </Field>
              <Row>
                <Button variant="primary" type="submit" disabled={busy}>
                  {busy ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
                <Button variant="ghost" type="button" disabled={busy} onClick={() => setEditing(null)}>
                  Annuler
                </Button>
              </Row>
            </Stack>
          </Card>
        ) : (
          <Card>
            <Stack as="form" onSubmit={onCreate}>
              <h2>Créer un utilisateur</h2>
              <Field label="Email">
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  required
                />
              </Field>
              <Field label="Nom affiché">
                <input
                  value={createForm.displayName}
                  onChange={(e) => setCreateForm({ ...createForm, displayName: e.target.value })}
                  required
                />
              </Field>
              <Field label="Mot de passe">
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  required
                  minLength={6}
                />
              </Field>
              <Field label="Rôle">
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as Role })}
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </Field>
              <Button variant="primary" type="submit" disabled={busy}>
                {busy ? 'Création…' : 'Créer'}
              </Button>
            </Stack>
          </Card>
        )}
      </Grid>
    </div>
  )
}
