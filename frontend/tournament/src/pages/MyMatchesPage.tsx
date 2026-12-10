import { useEffect, useState } from 'react'
import { mockApi, type ApiError, type MatchDto } from '../mocks/api'
import { Alert } from '../components/Alert/Alert'
import { MatchCard } from '../components/MatchCard/MatchCard'
import { Stack } from '../components/Stack/Stack'
import { StatusMessage } from '../components/StatusMessage/StatusMessage'
import { Text } from '../components/Text/Text'

export default function MyMatchesPage() {
  const [list, setList] = useState<MatchDto[] | null>(null)
  const [scores, setScores] = useState<Record<string, [string, string]>>({})
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.myMatches().then(setList).catch((e: ApiError) => setError(e.message))
  }, [reload])

  async function run(action: () => Promise<unknown>, successMessage: string) {
    setError(null)
    setFeedback(null)
    try {
      await action()
      setFeedback(successMessage)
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
      <Text as="p" muted>Saisissez le score (10 points gagnants) ; un joueur adverse le confirme ou le conteste.</Text>
      {error && <Alert>{error}</Alert>}
      {feedback && <Alert variant="success">{feedback}</Alert>}
      {!list ? <StatusMessage type="loading" message="Chargement…" /> : list.length === 0 ? <StatusMessage type="empty" message="Aucun match." /> : (
        <Stack>
          {list.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              scoreA={value(m.id, 0)}
              scoreB={value(m.id, 1)}
              onScoreChange={(side, v) => set(m.id, side, v)}
              onReport={() => run(() => mockApi.reportScore(m.id, Number(value(m.id, 0)), Number(value(m.id, 1))), 'Score enregistré.')}
              onConfirm={() => run(() => mockApi.confirm(m.id), 'Score confirmé.')}
              onDispute={() => run(() => mockApi.dispute(m.id), 'Score contesté.')}
            />
          ))}
        </Stack>
      )}
    </div>
  )
}
