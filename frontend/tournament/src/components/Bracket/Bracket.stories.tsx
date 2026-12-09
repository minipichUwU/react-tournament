import type { Meta, StoryObj } from '@storybook/react-vite'
import type { MatchDto } from '../../mocks/api'
import { Bracket } from './Bracket'

const sampleMatches: MatchDto[] = [
  {
    id: 'm1',
    tournamentName: 'Open',
    round: 1,
    position: 1,
    status: 'CONFIRMED',
    entryA: { id: 'e1', name: 'Alice', playerIds: ['u1'], elo: 1020, seed: 1 },
    entryB: { id: 'e2', name: 'Bob', playerIds: ['u2'], elo: 990, seed: 4 },
    scoreA: 10,
    scoreB: 5,
    winnerId: 'e1',
    reportedBy: 'u1',
    reportedByName: 'Alice',
    canReport: false,
    canConfirm: false,
  },
  {
    id: 'm2',
    tournamentName: 'Open',
    round: 1,
    position: 2,
    status: 'CONFIRMED',
    entryA: { id: 'e3', name: 'Chloe', playerIds: ['u3'], elo: 1010, seed: 2 },
    entryB: { id: 'e4', name: 'Marc', playerIds: ['u4'], elo: 980, seed: 3 },
    scoreA: 10,
    scoreB: 8,
    winnerId: 'e3',
    reportedBy: 'u3',
    reportedByName: 'Chloe',
    canReport: false,
    canConfirm: false,
  },
  {
    id: 'm3',
    tournamentName: 'Open',
    round: 2,
    position: 1,
    status: 'SCHEDULED',
    entryA: { id: 'e1', name: 'Alice', playerIds: ['u1'], elo: 1020, seed: 1 },
    entryB: { id: 'e3', name: 'Chloe', playerIds: ['u3'], elo: 1010, seed: 2 },
    scoreA: null,
    scoreB: null,
    winnerId: null,
    reportedBy: null,
    reportedByName: null,
    canReport: false,
    canConfirm: false,
  },
]

const meta: Meta<typeof Bracket> = {
  title: 'Domain/Bracket',
  component: Bracket,
}

export default meta
type Story = StoryObj<typeof Bracket>

export const TwoRounds: Story = {
  args: {
    rounds: 2,
    matches: sampleMatches,
  },
}
