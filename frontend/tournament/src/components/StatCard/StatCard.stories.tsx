import type { Meta, StoryObj } from '@storybook/react-vite'
import { StatCard } from './StatCard'

const meta: Meta<typeof StatCard> = {
  title: 'UI/StatCard',
  component: StatCard,
}

export default meta
type Story = StoryObj<typeof StatCard>

export const Default: Story = {
  args: {
    value: 1042,
    label: 'Elo',
  },
}
