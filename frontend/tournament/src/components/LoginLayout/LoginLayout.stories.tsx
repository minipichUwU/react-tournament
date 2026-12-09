import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Field } from '../Field/Field'
import { Stack } from '../Stack/Stack'
import { LoginLayout } from './LoginLayout'

const meta: Meta<typeof LoginLayout> = {
  title: 'Layout/LoginLayout',
  component: LoginLayout,
}

export default meta
type Story = StoryObj<typeof LoginLayout>

export const Default: Story = {
  args: {
    title: 'Tournoi de baby-foot',
    subtitle: 'Tableaux et classement Elo',
    children: (
      <Stack>
        <Field label="Email">
          <input type="email" placeholder="alice@example.com" />
        </Field>
        <Field label="Mot de passe">
          <input type="password" placeholder="••••••" />
        </Field>
        <Button variant="primary">Se connecter</Button>
      </Stack>
    ),
    demo: <p className="muted small">Comptes de démonstration</p>,
  },
}
