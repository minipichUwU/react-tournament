import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { mockApi, type ApiError, type PlayerDto } from '../mocks/api'

export default function PlayerPage() {
  const { id = '' } = useParams()
  const [p, setP] = useState<PlayerDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.player(id).then(setP).catch((e: ApiError) => setError(e.message))
  }, [id])

  if (!p) return error ? <div className="alert alert--error">{error}</div> : <div className="loading">Chargement…</div>

  return (
    <div className="narrow-page">
      <Link to="/ranking" className="back-link">← Classement</Link>
      <h1>{p.name}</h1>
      <div className="grid grid--3 section">
        <div className="card stat"><span className="stat__value">{p.elo}</span><span className="stat__label">Elo</span></div>
        <div className="card stat"><span className="stat__value">{p.played}</span><span className="stat__label">Matchs</span></div>
        <div className="card stat"><span className="stat__value">{p.wins}</span><span className="stat__label">Victoires</span></div>
      </div>
      <h2>Historique</h2>
      {p.history.length === 0 ? <p className="muted">Aucun match confirmé.</p> : (
        <ul className="stack stack--small">
          {p.history.map((m) => {
            const inA = !!m.entryA?.playerIds.includes(p.userId)
            const won = m.winnerId === (inA ? m.entryA?.id : m.entryB?.id)
            return (
              <li key={m.id} className="card row row--between">
                <span><span className={`badge ${won ? 'badge--success' : 'badge--danger'}`}>{won ? 'V' : 'D'}</span> {m.entryA?.name} {m.scoreA} – {m.scoreB} {m.entryB?.name}</span>
                <span className="small muted">{m.tournamentName}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
