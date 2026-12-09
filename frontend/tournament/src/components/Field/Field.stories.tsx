import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field } from './Field'

const meta: Meta<typeof Field> = {
  title: 'UI/Field',
  component: Field,
}

export default meta
type Story = StoryObj<typeof Field>

export const TextInput: Story = {
  args: {
    label: 'Email',
    children: <input type="email" placeholder="alice@example.com" />,
  },
}

export const SelectInput: Story = {
  args: {
    label: 'Format',
    children: (
      <select defaultValue="SINGLE_ELIMINATION">
        <option value="SINGLE_ELIMINATION">Élimination directe</option>
        <option value="ROUND_ROBIN">Poule</option>
      </select>
    ),
  },
}
