import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { mockApi, type ApiError, type TournamentDto, type UserSummary } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { Badge } from '../components/Badge/Badge'
import { Bracket } from '../components/Bracket/Bracket'
import { Button } from '../components/Button/Button'
import { Card } from '../components/Card/Card'
import { StatusMessage } from '../components/StatusMessage/StatusMessage'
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
      <Link to="/" className="back-link">← Tournois</Link>
      <div className="page-header">
        <div>
          <h1>{t.name} <Badge variant={STATUS[t.status][1]}>{STATUS[t.status][0]}</Badge></h1>
          <p>{FORMATS[t.format]} · {MODES[t.mode]} · organisé par {t.organizerName}</p>
        </div>
        {t.champion && <div className="champion">🏆 {t.champion.name}</div>}
      </div>
      {error && <Alert>{error}</Alert>}

      {t.status === 'REGISTRATION' && (
        <Card className="stack section">
          <h2>Inscriptions ({t.entries.length})</h2>
          <ul className="row row--wrap entry-list">
            {t.entries.map((e) => <li key={e.id} className="badge">{e.name} · {e.elo}</li>)}
          </ul>
          {t.registered ? (
            <Button variant="ghost" onClick={() => run(() => mockApi.unregister(t.id))}>Me désinscrire</Button>
          ) : (
            <div className="row">
              {t.mode === 'DOUBLES' && (
                <select value={partner} onChange={(e) => setPartner(e.target.value)} aria-label="Coéquipier">
                  <option value="">— coéquipier —</option>
                  {players.filter((p) => !registered.has(p.id)).map((p) => <option key={p.id} value={p.id}>{p.displayName}</option>)}
                </select>
              )}
              <Button variant="primary" onClick={() => run(() => mockApi.register(t.id, partner || undefined))}>M'inscrire</Button>
            </div>
          )}
          {t.organizer && <Button onClick={() => run(() => mockApi.start(t.id))}>Clore les inscriptions et générer le tableau</Button>}
        </Card>
      )}

      {t.format === 'SINGLE_ELIMINATION' && t.rounds > 0 && (
        <Bracket rounds={t.rounds} matches={t.matches} />
      )}

      {t.format === 'ROUND_ROBIN' && t.matches.length > 0 && (
        <div className="grid grid--2">
          <Card>
            <h2>Classement de la poule</h2>
            <table className="table table--compact">
              <thead><tr><th>#</th><th>Joueur</th><th className="num">J</th><th className="num">V</th><th className="num">D</th><th className="num">Diff.</th></tr></thead>
              <tbody>
                {t.standings.map((s, i) => <tr key={s.entryId}><td>{i + 1}</td><td>{s.name}</td><td className="num">{s.played}</td><td className="num">{s.wins}</td><td className="num">{s.losses}</td><td className="num">{s.pointsFor - s.pointsAgainst}</td></tr>)}
              </tbody>
            </table>
          </Card>
          <Card>
            <h2>Matchs</h2>
            <ul className="stack stack--small">
              {t.matches.map((m) => (
                <li key={m.id} className="row row--between">
                  <span>{m.entryA?.name} – {m.entryB?.name}</span>
                  <span className="num">{m.status === 'CONFIRMED' ? `${m.scoreA} – ${m.scoreB}` : m.status === 'REPORTED' ? 'à confirmer' : 'à jouer'}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  )
}
