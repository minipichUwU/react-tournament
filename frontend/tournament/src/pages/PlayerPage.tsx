import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { mockApi, type ApiError, type PlayerDto } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { Badge } from '../components/Badge/Badge'
import { Card } from '../components/Card/Card'
import { StatCard } from '../components/StatCard/StatCard'
import { StatusMessage } from '../components/StatusMessage/StatusMessage'

export default function PlayerPage() {
  const { id = '' } = useParams()
  const [p, setP] = useState<PlayerDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.player(id).then(setP).catch((e: ApiError) => setError(e.message))
  }, [id])

  if (!p) return error ? <Alert>{error}</Alert> : <StatusMessage type="loading" message="Chargement…" />

  return (
    <div className="narrow-page">
      <Link to="/ranking" className="back-link">← Classement</Link>
      <h1>{p.name}</h1>
      <div className="grid grid--3 section">
        <StatCard value={p.elo} label="Elo" />
        <StatCard value={p.played} label="Matchs" />
        <StatCard value={p.wins} label="Victoires" />
      </div>
      <h2>Historique</h2>
      {p.history.length === 0 ? <p className="muted">Aucun match confirmé.</p> : (
        <ul className="stack stack--small">
          {p.history.map((m) => {
            const inA = !!m.entryA?.playerIds.includes(p.userId)
            const won = m.winnerId === (inA ? m.entryA?.id : m.entryB?.id)
            return (
              <Card as="li" key={m.id} className="row row--between">
                <span><Badge variant={won ? 'success' : 'danger'}>{won ? 'V' : 'D'}</Badge> {m.entryA?.name} {m.scoreA} – {m.scoreB} {m.entryB?.name}</span>
                <span className="small muted">{m.tournamentName}</span>
              </Card>
            )
          })}
        </ul>
      )}
    </div>
  )
}
