import type { Meta, StoryObj } from '@storybook/react-vite';
import { Progress } from './Progress';

const meta = {
  title: 'UI/Progress',
  component: Progress,
  args: { label: 'Выполнено в твоём плане', done: 3, total: 10 },
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Partial: Story = {};
export const Empty: Story = { args: { done: 0, total: 0 } };
export const Complete: Story = { args: { done: 10, total: 10 } };
