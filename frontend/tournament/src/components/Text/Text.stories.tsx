import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from './Text'

const meta: Meta<typeof Text> = {
  title: 'UI/Text',
  component: Text,
}

export default meta
type Story = StoryObj<typeof Text>

export const Muted: Story = { args: { muted: true, children: 'Texte secondaire' } }
export const SmallMuted: Story = { args: { muted: true, small: true, children: 'Note' } }
export const StrongNum: Story = { args: { strong: true, num: true, children: '1042' } }
