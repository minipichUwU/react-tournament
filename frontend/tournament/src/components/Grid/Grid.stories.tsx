import type { Meta, StoryObj } from '@storybook/react-vite'
import { Grid } from './Grid'

const meta: Meta<typeof Grid> = {
  title: 'Layout/Grid',
  component: Grid,
}

export default meta
type Story = StoryObj<typeof Grid>

export const TwoColumns: Story = {
  args: {
    columns: 2,
    children: (
      <>
        <div>Colonne 1</div>
        <div>Colonne 2</div>
      </>
    ),
  },
}
