import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { mockApi, type ApiError, type TournamentDto, type UserSummary } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { BackLink } from '../components/BackLink/BackLink'
import { Badge } from '../components/Badge/Badge'
import { Bracket } from '../components/Bracket/Bracket'
import { Button } from '../components/Button/Button'
import { Card } from '../components/Card/Card'
import { Grid } from '../components/Grid/Grid'
import { PageHeader } from '../components/PageHeader/PageHeader'
import { Row } from '../components/Row/Row'
import { Stack } from '../components/Stack/Stack'
import { StatusMessage } from '../components/StatusMessage/StatusMessage'
import { Table } from '../components/Table/Table'
import { Text } from '../components/Text/Text'
import { FORMATS, MODES, STATUS } from './TournamentsPage'

export default function TournamentPage() {
  const { id = '' } = useParams()
  const [t, setT] = useState<TournamentDto | null>(null)
  const [players, setPlayers] = useState<UserSummary[]>([])
  const [partner, setPartner] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.getTournament(id).then(setT).catch((e: ApiError) => setError(e.message))
    mockApi.players().then(setPlayers).catch(() => setPlayers([]))
  }, [id])

  async function run(action: () => Promise<TournamentDto>) {
    setError(null)
    try {
      setT(await action())
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  if (!t) return error ? <Alert>{error}</Alert> : <StatusMessage type="loading" message="Chargement…" />
  const registered = new Set(t.entries.flatMap((e) => e.playerIds))

  return (
    <div>
      <BackLink to="/">← Tournois</BackLink>
      <PageHeader
        title={<>{t.name} <Badge variant={STATUS[t.status][1]}>{STATUS[t.status][0]}</Badge></>}
        subtitle={`${FORMATS[t.format]} · ${MODES[t.mode]} · organisé par ${t.organizerName}`}
        actions={t.champion && <Badge variant="accent">🏆 {t.champion.name}</Badge>}
      />
      {error && <Alert>{error}</Alert>}

      {t.status === 'REGISTRATION' && (
        <Card>
          <Stack>
            <h2>Inscriptions ({t.entries.length})</h2>
            <Row as="ul" wrap variant="entry-list">
              {t.entries.map((e) => <li key={e.id}><Badge>{e.name} · {e.elo}</Badge></li>)}
            </Row>
            {t.registered ? (
              <Button variant="ghost" onClick={() => run(() => mockApi.unregister(t.id))}>Me désinscrire</Button>
            ) : (
              <Row>
                {t.mode === 'DOUBLES' && (
                  <select value={partner} onChange={(e) => setPartner(e.target.value)} aria-label="Coéquipier">
                    <option value="">— coéquipier —</option>
                    {players.filter((p) => !registered.has(p.id)).map((p) => <option key={p.id} value={p.id}>{p.displayName}</option>)}
                  </select>
                )}
                <Button variant="primary" onClick={() => run(() => mockApi.register(t.id, partner || undefined))}>M'inscrire</Button>
              </Row>
            )}
            {t.organizer && <Button onClick={() => run(() => mockApi.start(t.id))}>Clore les inscriptions et générer le tableau</Button>}
          </Stack>
        </Card>
      )}

      {t.format === 'SINGLE_ELIMINATION' && t.rounds > 0 && (
        <Bracket rounds={t.rounds} matches={t.matches} />
      )}

      {t.format === 'ROUND_ROBIN' && t.matches.length > 0 && (
        <Grid columns={2}>
          <Card>
            <h2>Classement de la poule</h2>
            <Table compact>
              <thead><tr><th>#</th><th>Joueur</th><th><Text num>J</Text></th><th><Text num>V</Text></th><th><Text num>D</Text></th><th><Text num>Diff.</Text></th></tr></thead>
              <tbody>
                {t.standings.map((s, i) => <tr key={s.entryId}><td>{i + 1}</td><td>{s.name}</td><td><Text num>{s.played}</Text></td><td><Text num>{s.wins}</Text></td><td><Text num>{s.losses}</Text></td><td><Text num>{s.pointsFor - s.pointsAgainst}</Text></td></tr>)}
              </tbody>
            </Table>
          </Card>
          <Card>
            <h2>Matchs</h2>
            <Stack as="ul" gap="small">
              {t.matches.map((m) => (
                <Row as="li" key={m.id} justify="between">
                  <span>{m.entryA?.name} – {m.entryB?.name}</span>
                  <Text num>{m.status === 'CONFIRMED' ? `${m.scoreA} – ${m.scoreB}` : m.status === 'REPORTED' ? 'à confirmer' : 'à jouer'}</Text>
                </Row>
              ))}
            </Stack>
          </Card>
        </Grid>
      )}
    </div>
  )
}
