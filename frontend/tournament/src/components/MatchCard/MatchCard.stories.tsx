import type { Meta, StoryObj } from '@storybook/react-vite'
import type { MatchDto } from '../../mocks/api'
import { MatchCard } from './MatchCard'

const baseMatch: MatchDto = {
  id: 'm1',
  tournamentName: 'Open de printemps',
  round: 1,
  position: 1,
  status: 'SCHEDULED',
  entryA: { id: 'e1', name: 'Alice', playerIds: ['u1'], elo: 1020, seed: 1 },
  entryB: { id: 'e2', name: 'Bob', playerIds: ['u2'], elo: 990, seed: 2 },
  scoreA: null,
  scoreB: null,
  winnerId: null,
  reportedBy: null,
  reportedByName: null,
  canReport: true,
  canConfirm: false,
}

const meta: Meta<typeof MatchCard> = {
  title: 'Domain/MatchCard',
  component: MatchCard,
  args: {
    scoreA: '',
    scoreB: '',
    onScoreChange: () => undefined,
    onReport: () => undefined,
    onConfirm: () => undefined,
    onDispute: () => undefined,
  },
}

export default meta
type Story = StoryObj<typeof MatchCard>

export const ToReport: Story = {
  args: {
    match: baseMatch,
    scoreA: '10',
    scoreB: '7',
  },
}

export const ToConfirm: Story = {
  args: {
    match: {
      ...baseMatch,
      status: 'REPORTED',
      scoreA: 10,
      scoreB: 6,
      reportedByName: 'Alice',
      canReport: false,
      canConfirm: true,
    },
  },
}

export const Confirmed: Story = {
  args: {
    match: {
      ...baseMatch,
      status: 'CONFIRMED',
      scoreA: 10,
      scoreB: 4,
      winnerId: 'e1',
      canReport: false,
      canConfirm: false,
    },
  },
}
