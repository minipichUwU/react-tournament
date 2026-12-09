import type { Meta, StoryObj } from '@storybook/react-vite'
import { NarrowPage } from './NarrowPage'

const meta: Meta<typeof NarrowPage> = {
  title: 'Layout/NarrowPage',
  component: NarrowPage,
}

export default meta
type Story = StoryObj<typeof NarrowPage>

export const Default: Story = {
  args: {
    children: 'Contenu centré',
  },
}
