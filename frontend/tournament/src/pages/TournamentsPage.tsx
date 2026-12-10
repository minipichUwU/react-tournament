import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { mockApi, type ApiError, type Format, type Mode, type TournamentRequest, type TournamentStatus, type TournamentSummary } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { Badge, type BadgeVariant } from '../components/Badge/Badge'
import { Button } from '../components/Button/Button'
import { Card } from '../components/Card/Card'
import { Field } from '../components/Field/Field'
import { Grid } from '../components/Grid/Grid'
import { PageHeader } from '../components/PageHeader/PageHeader'
import { Row } from '../components/Row/Row'
import { Stack } from '../components/Stack/Stack'
import { StatusMessage } from '../components/StatusMessage/StatusMessage'
import { Text } from '../components/Text/Text'

export const FORMATS: Record<Format, string> = { SINGLE_ELIMINATION: 'Élimination directe', ROUND_ROBIN: 'Poule' }
export const MODES: Record<Mode, string> = { SINGLES: 'Simple', DOUBLES: 'Double' }
export const STATUS: Record<TournamentStatus, [string, BadgeVariant]> = { REGISTRATION: ['Inscriptions', 'info'], IN_PROGRESS: ['En cours', 'success'], FINISHED: ['Terminé', 'default'] }

const inOneWeek = () => {
  const d = new Date(Date.now() + 7 * 86_400_000)
  d.setHours(12, 0, 0, 0)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function TournamentsPage() {
  const navigate = useNavigate()
  const [list, setList] = useState<TournamentSummary[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [status, setStatus] = useState<TournamentStatus | ''>('')
  const [form, setForm] = useState<TournamentRequest>({ name: '', format: 'SINGLE_ELIMINATION', mode: 'SINGLES', registrationDeadline: inOneWeek() })
  const [error, setError] = useState<ApiError | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    mockApi
      .listTournaments(status || undefined)
      .then(setList)
      .catch((e: ApiError) => setError(e))
      .finally(() => setLoading(false))
  }, [status])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setCreating(true)
    setError(null)
    try {
      const t = await mockApi.createTournament(form)
      navigate(`/tournaments/${t.id}`)
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Tournois"
        subtitle="Inscrivez-vous, jouez, faites confirmer vos scores."
        actions={
          <select value={status} onChange={(e) => setStatus(e.target.value as TournamentStatus | '')} aria-label="Statut">
            <option value="">Tous</option>
            {(Object.keys(STATUS) as TournamentStatus[]).map((s) => <option key={s} value={s}>{STATUS[s][0]}</option>)}
          </select>
        }
      />
      {error && <Alert>{error.fields ? Object.values(error.fields).join(' · ') : error.message}</Alert>}
      <Grid columns={2}>
        <Stack>
          {loading || !list ? <StatusMessage type="loading" message="Chargement…" /> : list.length === 0 ? <StatusMessage type="empty" message="Aucun tournoi." /> : list.map((t) => (
            <Card key={t.id} to={`/tournaments/${t.id}`}>
              <Stack gap="small">
                <Row justify="between">
                  <Text strong>{t.name}</Text>
                  <Badge variant={STATUS[t.status][1]}>{STATUS[t.status][0]}</Badge>
                </Row>
                <Text muted small>{FORMATS[t.format]} · {MODES[t.mode]} · organisé par {t.organizerName}</Text>
                <Text small>{t.entries} inscrit(s){t.registered && ' · vous participez'} · inscriptions jusqu'au {new Date(t.registrationDeadline).toLocaleDateString('fr-FR')}</Text>
              </Stack>
            </Card>
          ))}
        </Stack>
        <Card>
          <Stack as="form" onSubmit={onSubmit}>
            <h2>Créer un tournoi</h2>
            <Field label="Nom"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} /></Field>
            <Field label="Format"><select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as Format })}>{(Object.keys(FORMATS) as Format[]).map((f) => <option key={f} value={f}>{FORMATS[f]}</option>)}</select></Field>
            <Field label="Mode"><select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as Mode })}>{(Object.keys(MODES) as Mode[]).map((m) => <option key={m} value={m}>{MODES[m]}</option>)}</select></Field>
            <Field label="Fin des inscriptions"><input type="datetime-local" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} required /></Field>
            <Button variant="primary" type="submit" disabled={creating}>{creating ? 'Création…' : 'Créer'}</Button>
          </Stack>
        </Card>
      </Grid>
    </div>
  )
}
