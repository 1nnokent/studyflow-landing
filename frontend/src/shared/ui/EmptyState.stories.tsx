import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmptyState } from './EmptyState';
import { Button } from './Button';

const meta = {
  title: 'UI/EmptyState',
  component: EmptyState,
  args: { title: 'Начнём с одной задачи', description: 'Добавь ближайшее задание в свой план.' },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;
export const NewPlan: Story = { args: { action: <Button>Добавить задачу</Button> } };
export const NoResults: Story = {
  args: {
    title: 'Ничего не нашлось',
    description: 'Попробуй другой запрос или сбрось фильтры.',
    icon: 'search',
  },
};
