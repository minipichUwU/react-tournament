import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta: Meta<typeof Badge> = {
  title: 'UI/Badge',
  component: Badge,
}

export default meta
type Story = StoryObj<typeof Badge>

export const Default: Story = { args: { children: 'Terminé' } }
export const Accent: Story = { args: { variant: 'accent', children: 'admin' } }
export const Info: Story = { args: { variant: 'info', children: 'Inscriptions' } }
export const Success: Story = { args: { variant: 'success', children: 'En cours' } }
export const Danger: Story = { args: { variant: 'danger', children: 'D' } }
