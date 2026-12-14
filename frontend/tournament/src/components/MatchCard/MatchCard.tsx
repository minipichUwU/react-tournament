import type { MatchDto } from '../../mocks/api'
import { Button } from '../Button/Button'
import '../Card/Card.scss'
import '../Row/Row.scss'
import '../Text/Text.scss'
import './MatchCard.scss'

export interface MatchCardProps {
  match: MatchDto
  scoreA: string
  scoreB: string
  onScoreChange: (side: 0 | 1, value: string) => void
  onReport: () => void
  onConfirm: () => void
  onDispute: () => void
}

export function MatchCard({
  match,
  scoreA,
  scoreB,
  onScoreChange,
  onReport,
  onConfirm,
  onDispute,
}: MatchCardProps) {
  return (
    <div className={`card match-card${match.canReport || match.canConfirm ? ' match-card--todo' : ''}`}>
      <div className="small muted">{match.tournamentName}</div>
      <div className="match-card__line">
        <span className={match.winnerId && match.winnerId === match.entryA?.id ? 'strong' : ''}>
          {match.entryA?.name}
        </span>
        {match.canReport ? (
          <span className="row">
            <input
              className="score-input"
              type="number"
              min={0}
              max={10}
              value={scoreA}
              onChange={(e) => onScoreChange(0, e.target.value)}
              aria-label={`Score de ${match.entryA?.name}`}
            />
            –
            <input
              className="score-input"
              type="number"
              min={0}
              max={10}
              value={scoreB}
              onChange={(e) => onScoreChange(1, e.target.value)}
              aria-label={`Score de ${match.entryB?.name}`}
            />
          </span>
        ) : (
          <span className="num strong">
            {match.scoreA ?? '–'} – {match.scoreB ?? '–'}
          </span>
        )}
        <span className={match.winnerId && match.winnerId === match.entryB?.id ? 'strong' : ''}>
          {match.entryB?.name}
        </span>
      </div>
      <div className="row row--between">
        <span className="small">
          {match.status === 'SCHEDULED' && 'À jouer'}
          {match.status === 'REPORTED' &&
            `Score saisi par ${match.reportedByName}${match.canConfirm ? ' — à vous de confirmer' : ' — en attente de confirmation adverse'}`}
          {match.status === 'CONFIRMED' && 'Confirmé'}
        </span>
        <span className="row">
          {match.canReport && (
            <Button variant="primary" size="small" onClick={onReport}>
              Enregistrer
            </Button>
          )}
          {match.canConfirm && (
            <>
              <Button variant="primary" size="small" onClick={onConfirm}>
                Confirmer
              </Button>
              <Button variant="danger" size="small" onClick={onDispute}>
                Contester
              </Button>
            </>
          )}
        </span>
      </div>
    </div>
  )
}
