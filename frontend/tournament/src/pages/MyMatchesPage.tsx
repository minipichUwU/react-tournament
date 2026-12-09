import { useEffect, useState } from 'react'
import { mockApi, type ApiError, type MatchDto } from '../mocks/api'

export default function MyMatchesPage() {
  const [list, setList] = useState<MatchDto[] | null>(null)
  const [scores, setScores] = useState<Record<string, [string, string]>>({})
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.myMatches().then(setList).catch((e: ApiError) => setError(e.message))
  }, [reload])

  async function run(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  const value = (id: string, i: 0 | 1) => scores[id]?.[i] ?? ''
  const set = (id: string, i: 0 | 1, v: string) => {
    const current: [string, string] = scores[id] ?? ['', '']
    const next: [string, string] = [...current]
    next[i] = v
    setScores({ ...scores, [id]: next })
  }

  return (
    <div>
      <h1>Mes matchs</h1>
      <p className="muted">Saisissez le score (10 points gagnants) ; un joueur adverse le confirme ou le conteste.</p>
      {error && <div className="alert alert--error">{error}</div>}
      {!list ? <div className="loading">Chargement…</div> : list.length === 0 ? <div className="empty">Aucun match.</div> : (
        <div className="stack">
          {list.map((m) => (
            <div key={m.id} className={`card match-card${m.canReport || m.canConfirm ? ' match-card--todo' : ''}`}>
              <div className="small muted">{m.tournamentName}</div>
              <div className="match-card__line">
                <span className={m.winnerId && m.winnerId === m.entryA?.id ? 'strong' : ''}>{m.entryA?.name}</span>
                {m.canReport ? (
                  <span className="row">
                    <input className="score-input" type="number" min={0} max={10} value={value(m.id, 0)} onChange={(e) => set(m.id, 0, e.target.value)} aria-label={`Score de ${m.entryA?.name}`} />
                    –
                    <input className="score-input" type="number" min={0} max={10} value={value(m.id, 1)} onChange={(e) => set(m.id, 1, e.target.value)} aria-label={`Score de ${m.entryB?.name}`} />
                  </span>
                ) : (
                  <span className="num strong">{m.scoreA ?? '–'} – {m.scoreB ?? '–'}</span>
                )}
                <span className={m.winnerId && m.winnerId === m.entryB?.id ? 'strong' : ''}>{m.entryB?.name}</span>
              </div>
              <div className="row row--between">
                <span className="small">
                  {m.status === 'SCHEDULED' && 'À jouer'}
                  {m.status === 'REPORTED' && `Score saisi par ${m.reportedByName}${m.canConfirm ? ' — à vous de confirmer' : ' — en attente de confirmation adverse'}`}
                  {m.status === 'CONFIRMED' && 'Confirmé'}
                </span>
                <span className="row">
                  {m.canReport && <button className="btn btn--primary btn--small" onClick={() => run(() => mockApi.reportScore(m.id, Number(value(m.id, 0)), Number(value(m.id, 1))))}>Enregistrer</button>}
                  {m.canConfirm && <button className="btn btn--primary btn--small" onClick={() => run(() => mockApi.confirm(m.id))}>Confirmer</button>}
                  {m.canConfirm && <button className="btn btn--danger btn--small" onClick={() => run(() => mockApi.dispute(m.id))}>Contester</button>}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
