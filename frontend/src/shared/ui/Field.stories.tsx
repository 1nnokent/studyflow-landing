import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from './Field';

const meta = {
  title: 'UI/Field',
  component: Field,
  args: {
    id: 'story-title',
    label: 'Название задачи',
    required: true,
    children: <input id="story-title" placeholder="Подготовить доклад" />,
  },
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { hint: 'Коротко опиши следующий шаг.' } };
export const Error: Story = {
  args: {
    error: 'Введите название задачи',
    children: <input id="story-title" aria-invalid="true" aria-describedby="story-title-error" />,
  },
};
export const Disabled: Story = {
  args: { children: <input id="story-title" disabled value="Подготовить доклад" readOnly /> },
};
