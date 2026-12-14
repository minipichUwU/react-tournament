import type { MatchDto } from '../../mocks/api'
import '../Text/Text.scss'
import './Bracket.scss'

export interface BracketProps {
  rounds: number
  matches: MatchDto[]
}

const roundName = (round: number, rounds: number) =>
  round === rounds
    ? 'Finale'
    : round === rounds - 1
      ? 'Demi-finales'
      : round === rounds - 2
        ? 'Quarts de finale'
        : `Tour ${round}`

function BracketSide({ match, side }: { match: MatchDto; side: 'A' | 'B' }) {
  const entry = side === 'A' ? match.entryA : match.entryB
  const score = side === 'A' ? match.scoreA : match.scoreB
  const won = !!entry && match.winnerId === entry.id

  return (
    <div className={`bracket__side${won ? ' bracket__side--won' : ''}`}>
      <span>
        {entry ? (
          <>
            {entry.seed && <span className="seed">{entry.seed}</span>}
            {entry.name}
          </>
        ) : (
          <span className="muted">{match.status === 'BYE' ? 'exempt' : '—'}</span>
        )}
      </span>
      <span className="num">{score ?? ''}</span>
    </div>
  )
}

export function Bracket({ rounds, matches }: BracketProps) {
  const roundList = Array.from({ length: rounds }, (_, i) => i + 1)

  return (
    <div className="bracket" aria-label="Tableau">
      {roundList.map((r) => (
        <div key={r} className="bracket__round">
          <h3>{roundName(r, rounds)}</h3>
          {matches
            .filter((m) => m.round === r)
            .map((m) => (
              <div key={m.id} className={`bracket__match bracket__match--${m.status.toLowerCase()}`}>
                <BracketSide match={m} side="A" />
                <BracketSide match={m} side="B" />
              </div>
            ))}
        </div>
      ))}
    </div>
  )
}
