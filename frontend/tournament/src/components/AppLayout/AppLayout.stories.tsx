import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { Card } from '../Card/Card'
import { AppLayout, type NavItem } from './AppLayout'

const baseNav: NavItem[] = [
  { to: '/', label: 'Tournois', end: true },
  { to: '/matches', label: 'Mes matchs' },
  { to: '/ranking', label: 'Classement' },
]

const adminNav: NavItem[] = [
  ...baseNav,
  { to: '/users', label: 'Utilisateurs' },
]

const meta: Meta<typeof AppLayout> = {
  title: 'Layout/AppLayout',
  component: AppLayout,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/']}>
        <Story />
      </MemoryRouter>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof AppLayout>

export const User: Story = {
  args: {
    brand: 'Tournoi de baby-foot',
    navItems: baseNav,
    userName: 'Alice Martin',
    isAdmin: false,
    onLogout: () => undefined,
    children: <Card>Contenu principal de la page</Card>,
  },
}

export const Admin: Story = {
  args: {
    brand: 'Tournoi de baby-foot',
    navItems: adminNav,
    userName: 'Admin',
    isAdmin: true,
    onLogout: () => undefined,
    children: <Card>Contenu principal (vue administrateur)</Card>,
  },
}
