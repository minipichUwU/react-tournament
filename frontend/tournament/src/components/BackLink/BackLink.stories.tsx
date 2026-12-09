import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { BackLink } from './BackLink'

const meta: Meta<typeof BackLink> = {
  title: 'UI/BackLink',
  component: BackLink,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof BackLink>

export const Default: Story = {
  args: {
    to: '/ranking',
    children: '← Classement',
  },
}
