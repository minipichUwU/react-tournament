import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { mockApi, type ApiError, type Format, type Mode, type TournamentRequest, type TournamentStatus, type TournamentSummary } from '../mocks/api'

export const FORMATS: Record<Format, string> = { SINGLE_ELIMINATION: 'Élimination directe', ROUND_ROBIN: 'Poule' }
export const MODES: Record<Mode, string> = { SINGLES: 'Simple', DOUBLES: 'Double' }
export const STATUS: Record<TournamentStatus, [string, string]> = { REGISTRATION: ['Inscriptions', 'badge--info'], IN_PROGRESS: ['En cours', 'badge--success'], FINISHED: ['Terminé', ''] }

const inOneWeek = () => {
  const d = new Date(Date.now() + 7 * 86_400_000)
  d.setHours(12, 0, 0, 0)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function TournamentsPage() {
  const navigate = useNavigate()
  const [list, setList] = useState<TournamentSummary[] | null>(null)
  const [status, setStatus] = useState<TournamentStatus | ''>('')
  const [form, setForm] = useState<TournamentRequest>({ name: '', format: 'SINGLE_ELIMINATION', mode: 'SINGLES', registrationDeadline: inOneWeek() })
  const [error, setError] = useState<ApiError | null>(null)

  useEffect(() => {
    mockApi.listTournaments(status || undefined).then(setList).catch((e: ApiError) => setError(e))
  }, [status])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      const t = await mockApi.createTournament(form)
      navigate(`/tournaments/${t.id}`)
    } catch (e) {
      setError(e as ApiError)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Tournois</h1>
          <p>Inscrivez-vous, jouez, faites confirmer vos scores.</p>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as TournamentStatus | '')} aria-label="Statut">
          <option value="">Tous</option>
          {(Object.keys(STATUS) as TournamentStatus[]).map((s) => <option key={s} value={s}>{STATUS[s][0]}</option>)}
        </select>
      </div>
      {error && <div className="alert alert--error">{error.fields ? Object.values(error.fields).join(' · ') : error.message}</div>}
      <div className="grid grid--2">
        <div className="stack">
          {!list ? <div className="loading">Chargement…</div> : list.length === 0 ? <div className="empty">Aucun tournoi.</div> : list.map((t) => (
            <Link key={t.id} to={`/tournaments/${t.id}`} className="card card--link stack stack--small">
              <div className="row row--between"><span className="card__title">{t.name}</span><span className={`badge ${STATUS[t.status][1]}`}>{STATUS[t.status][0]}</span></div>
              <span className="card__meta">{FORMATS[t.format]} · {MODES[t.mode]} · organisé par {t.organizerName}</span>
              <span className="small">{t.entries} inscrit(s){t.registered && ' · vous participez'} · inscriptions jusqu'au {new Date(t.registrationDeadline).toLocaleDateString('fr-FR')}</span>
            </Link>
          ))}
        </div>
        <form className="card stack" onSubmit={onSubmit}>
          <h2>Créer un tournoi</h2>
          <label className="field"><span>Nom</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} /></label>
          <label className="field"><span>Format</span><select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as Format })}>{(Object.keys(FORMATS) as Format[]).map((f) => <option key={f} value={f}>{FORMATS[f]}</option>)}</select></label>
          <label className="field"><span>Mode</span><select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as Mode })}>{(Object.keys(MODES) as Mode[]).map((m) => <option key={m} value={m}>{MODES[m]}</option>)}</select></label>
          <label className="field"><span>Fin des inscriptions</span><input type="datetime-local" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} required /></label>
          <button className="btn btn--primary">Créer</button>
        </form>
      </div>
    </div>
  )
}
