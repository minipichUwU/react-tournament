import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { mockApi, type ApiError, type RankingRow } from '../mocks/api'

export default function RankingPage() {
  const [rows, setRows] = useState<RankingRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.ranking().then(setRows).catch((e: ApiError) => setError(e.message))
  }, [])

  return (
    <div className="narrow-page">
      <h1>Classement Elo</h1>
      <p className="muted">Départ à 1000, K = 32 ; en double, l'Elo de l'équipe est la moyenne des deux joueurs.</p>
      {error && <div className="alert alert--error">{error}</div>}
      {!rows ? <div className="loading">Chargement…</div> : rows.length === 0 ? <div className="empty">Aucun match confirmé.</div> : (
        <table className="table">
          <thead><tr><th>#</th><th>Joueur</th><th className="num">Elo</th><th className="num">Matchs</th><th className="num">Victoires</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.userId}>
                <td>{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}</td>
                <td><Link to={`/players/${r.userId}`}>{r.name}</Link></td>
                <td className="num strong">{r.elo}</td>
                <td className="num">{r.played}</td>
                <td className="num">{r.wins} ({Math.round((r.wins * 100) / r.played)} %)</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
