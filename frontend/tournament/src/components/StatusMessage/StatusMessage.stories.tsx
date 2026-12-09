import type { Meta, StoryObj } from '@storybook/react-vite'
import { StatusMessage } from './StatusMessage'

const meta: Meta<typeof StatusMessage> = {
  title: 'UI/StatusMessage',
  component: StatusMessage,
}

export default meta
type Story = StoryObj<typeof StatusMessage>

export const Loading: Story = {
  args: { type: 'loading', message: 'Chargement…' },
}

export const Empty: Story = {
  args: { type: 'empty', message: 'Aucun tournoi.' },
}
