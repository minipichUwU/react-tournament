import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { mockApi, type ApiError, type PlayerDto } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { BackLink } from '../components/BackLink/BackLink'
import { Badge } from '../components/Badge/Badge'
import { Card } from '../components/Card/Card'
import { Grid } from '../components/Grid/Grid'
import { NarrowPage } from '../components/NarrowPage/NarrowPage'
import { Row } from '../components/Row/Row'
import { Stack } from '../components/Stack/Stack'
import { StatCard } from '../components/StatCard/StatCard'
import { StatusMessage } from '../components/StatusMessage/StatusMessage'
import { Text } from '../components/Text/Text'

export default function PlayerPage() {
  const { id = '' } = useParams()
  const [p, setP] = useState<PlayerDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.player(id).then(setP).catch((e: ApiError) => setError(e.message))
  }, [id])

  if (!p) return error ? <Alert>{error}</Alert> : <StatusMessage type="loading" message="Chargement…" />

  return (
    <NarrowPage>
      <BackLink to="/ranking">← Classement</BackLink>
      <h1>{p.name}</h1>
      <Grid columns={3} section>
        <StatCard value={p.elo} label="Elo" />
        <StatCard value={p.played} label="Matchs" />
        <StatCard value={p.wins} label="Victoires" />
      </Grid>
      <h2>Historique</h2>
      {p.history.length === 0 ? <Text as="p" muted>Aucun match confirmé.</Text> : (
        <Stack as="ul" gap="small">
          {p.history.map((m) => {
            const inA = !!m.entryA?.playerIds.includes(p.userId)
            const won = m.winnerId === (inA ? m.entryA?.id : m.entryB?.id)
            return (
              <Card as="li" key={m.id}>
                <Row justify="between">
                  <span><Badge variant={won ? 'success' : 'danger'}>{won ? 'V' : 'D'}</Badge> {m.entryA?.name} {m.scoreA} – {m.scoreB} {m.entryB?.name}</span>
                  <Text small muted>{m.tournamentName}</Text>
                </Row>
              </Card>
            )
          })}
        </Stack>
      )}
    </NarrowPage>
  )
}
