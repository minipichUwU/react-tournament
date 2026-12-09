import type { Meta, StoryObj } from '@storybook/react-vite'
import { Row } from './Row'

const meta: Meta<typeof Row> = {
  title: 'Layout/Row',
  component: Row,
}

export default meta
type Story = StoryObj<typeof Row>

export const Between: Story = {
  args: {
    justify: 'between',
    children: (
      <>
        <span>Gauche</span>
        <span>Droite</span>
      </>
    ),
  },
}
