import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'

const meta: Meta<typeof Button> = {
  title: 'UI/Button',
  component: Button,
  args: {
    children: 'Action',
  },
}

export default meta
type Story = StoryObj<typeof Button>

export const Default: Story = {}
export const Primary: Story = { args: { variant: 'primary', children: 'Se connecter' } }
export const Ghost: Story = { args: { variant: 'ghost', children: 'Utiliser' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Contester' } }
export const Small: Story = { args: { variant: 'primary', size: 'small', children: 'Confirmer' } }
export const Disabled: Story = { args: { variant: 'primary', disabled: true, children: 'Connexion…' } }
