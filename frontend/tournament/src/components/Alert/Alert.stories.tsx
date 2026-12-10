import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert } from './Alert'

const meta: Meta<typeof Alert> = {
  title: 'UI/Alert',
  component: Alert,
}

export default meta
type Story = StoryObj<typeof Alert>

export const Error: Story = {
  args: {
    variant: 'error',
    children: 'Identifiants invalides ou serveur indisponible.',
  },
}

export const Success: Story = {
  args: {
    variant: 'success',
    children: 'Action effectuée avec succès.',
  },
}
