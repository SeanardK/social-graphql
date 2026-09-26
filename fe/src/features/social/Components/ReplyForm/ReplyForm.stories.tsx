import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReplyForm } from './ReplyForm';

const meta = {
  title: 'Social/ReplyForm',
  component: ReplyForm,
  args: { onSubmit: async () => true },
} satisfies Meta<typeof ReplyForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Pending: Story = { args: { pending: true } };

export const Failed: Story = { args: { error: 'Demo failure message.' } };
