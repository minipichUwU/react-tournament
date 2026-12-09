import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from './Stack'

const meta: Meta<typeof Stack> = {
  title: 'Layout/Stack',
  component: Stack,
}

export default meta
type Story = StoryObj<typeof Stack>

export const Default: Story = {
  args: {
    children: (
      <>
        <div>Élément 1</div>
        <div>Élément 2</div>
      </>
    ),
  },
}

export const Small: Story = {
  args: {
    gap: 'small',
    children: (
      <>
        <div>Élément 1</div>
        <div>Élément 2</div>
      </>
    ),
  },
}
