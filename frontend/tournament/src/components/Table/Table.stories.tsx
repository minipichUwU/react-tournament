import type { Meta, StoryObj } from '@storybook/react-vite'
import { Table } from './Table'

const meta: Meta<typeof Table> = {
  title: 'UI/Table',
  component: Table,
}

export default meta
type Story = StoryObj<typeof Table>

export const Default: Story = {
  args: {
    children: (
      <>
        <thead>
          <tr>
            <th>#</th>
            <th>Joueur</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>Alice</td>
          </tr>
        </tbody>
      </>
    ),
  },
}

export const Compact: Story = {
  args: {
    compact: true,
    children: Default.args?.children,
  },
}
