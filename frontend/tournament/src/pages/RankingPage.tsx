import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { mockApi, type ApiError, type RankingRow } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { NarrowPage } from '../components/NarrowPage/NarrowPage'
import { StatusMessage } from '../components/StatusMessage/StatusMessage'
import { Table } from '../components/Table/Table'
import { Text } from '../components/Text/Text'

export default function RankingPage() {
  const [rows, setRows] = useState<RankingRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.ranking().then(setRows).catch((e: ApiError) => setError(e.message))
  }, [])

  return (
    <NarrowPage>
      <h1>Classement Elo</h1>
      <Text as="p" muted>Départ à 1000, K = 32 ; en double, l'Elo de l'équipe est la moyenne des deux joueurs.</Text>
      {error && <Alert>{error}</Alert>}
      {!rows ? <StatusMessage type="loading" message="Chargement…" /> : rows.length === 0 ? <StatusMessage type="empty" message="Aucun match confirmé." /> : (
        <Table>
          <thead><tr><th>#</th><th>Joueur</th><th><Text num>Elo</Text></th><th><Text num>Matchs</Text></th><th><Text num>Victoires</Text></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.userId}>
                <td>{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}</td>
                <td><Link to={`/players/${r.userId}`}>{r.name}</Link></td>
                <td><Text num strong>{r.elo}</Text></td>
                <td><Text num>{r.played}</Text></td>
                <td><Text num>{r.wins} ({Math.round((r.wins * 100) / r.played)} %)</Text></td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </NarrowPage>
  )
}
