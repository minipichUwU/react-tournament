import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { mockApi, type ApiError, type MatchDto, type TournamentDto, type UserSummary } from '../mocks/api'
import { FORMATS, MODES, STATUS } from './TournamentsPage'

const roundName = (round: number, rounds: number) => (round === rounds ? 'Finale' : round === rounds - 1 ? 'Demi-finales' : round === rounds - 2 ? 'Quarts de finale' : `Tour ${round}`)

function Side({ match, side }: { match: MatchDto; side: 'A' | 'B' }) {
  const e = side === 'A' ? match.entryA : match.entryB
  const score = side === 'A' ? match.scoreA : match.scoreB
  const won = !!e && match.winnerId === e.id
  return (
    <div className={`bracket__side${won ? ' bracket__side--won' : ''}`}>
      <span>{e ? <>{e.seed && <span className="seed">{e.seed}</span>}{e.name}</> : <span className="muted">{match.status === 'BYE' ? 'exempt' : '—'}</span>}</span>
      <span className="num">{score ?? ''}</span>
    </div>
  )
}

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

  if (!t) return error ? <div className="alert alert--error">{error}</div> : <div className="loading">Chargement…</div>
  const registered = new Set(t.entries.flatMap((e) => e.playerIds))
  const rounds = Array.from({ length: t.rounds }, (_, i) => i + 1)

  return (
    <div>
      <Link to="/" className="back-link">← Tournois</Link>
      <div className="page-header">
        <div>
          <h1>{t.name} <span className={`badge ${STATUS[t.status][1]}`}>{STATUS[t.status][0]}</span></h1>
          <p>{FORMATS[t.format]} · {MODES[t.mode]} · organisé par {t.organizerName}</p>
        </div>
        {t.champion && <div className="champion">🏆 {t.champion.name}</div>}
      </div>
      {error && <div className="alert alert--error">{error}</div>}

      {t.status === 'REGISTRATION' && (
        <div className="card stack section">
          <h2>Inscriptions ({t.entries.length})</h2>
          <ul className="row row--wrap entry-list">
            {t.entries.map((e) => <li key={e.id} className="badge">{e.name} · {e.elo}</li>)}
          </ul>
          {t.registered ? (
            <button className="btn btn--ghost" onClick={() => run(() => mockApi.unregister(t.id))}>Me désinscrire</button>
          ) : (
            <div className="row">
              {t.mode === 'DOUBLES' && (
                <select value={partner} onChange={(e) => setPartner(e.target.value)} aria-label="Coéquipier">
                  <option value="">— coéquipier —</option>
                  {players.filter((p) => !registered.has(p.id)).map((p) => <option key={p.id} value={p.id}>{p.displayName}</option>)}
                </select>
              )}
              <button className="btn btn--primary" onClick={() => run(() => mockApi.register(t.id, partner || undefined))}>M'inscrire</button>
            </div>
          )}
          {t.organizer && <button className="btn" onClick={() => run(() => mockApi.start(t.id))}>Clore les inscriptions et générer le tableau</button>}
        </div>
      )}

      {t.format === 'SINGLE_ELIMINATION' && t.rounds > 0 && (
        <div className="bracket" aria-label="Tableau">
          {rounds.map((r) => (
            <div key={r} className="bracket__round">
              <h3>{roundName(r, t.rounds)}</h3>
              {t.matches.filter((m) => m.round === r).map((m) => (
                <div key={m.id} className={`bracket__match bracket__match--${m.status.toLowerCase()}`}>
                  <Side match={m} side="A" />
                  <Side match={m} side="B" />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {t.format === 'ROUND_ROBIN' && t.matches.length > 0 && (
        <div className="grid grid--2">
          <div className="card">
            <h2>Classement de la poule</h2>
            <table className="table table--compact">
              <thead><tr><th>#</th><th>Joueur</th><th className="num">J</th><th className="num">V</th><th className="num">D</th><th className="num">Diff.</th></tr></thead>
              <tbody>
                {t.standings.map((s, i) => <tr key={s.entryId}><td>{i + 1}</td><td>{s.name}</td><td className="num">{s.played}</td><td className="num">{s.wins}</td><td className="num">{s.losses}</td><td className="num">{s.pointsFor - s.pointsAgainst}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="card">
            <h2>Matchs</h2>
            <ul className="stack stack--small">
              {t.matches.map((m) => (
                <li key={m.id} className="row row--between">
                  <span>{m.entryA?.name} – {m.entryB?.name}</span>
                  <span className="num">{m.status === 'CONFIRMED' ? `${m.scoreA} – ${m.scoreB}` : m.status === 'REPORTED' ? 'à confirmer' : 'à jouer'}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
