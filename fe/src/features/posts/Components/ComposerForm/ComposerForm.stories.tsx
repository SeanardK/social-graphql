import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComposerForm } from './ComposerForm';

const meta = {
  title: 'Posts/ComposerForm',
  component: ComposerForm,
  args: { onSubmit: async () => true },
} satisfies Meta<typeof ComposerForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Pending: Story = { args: { pending: true } };

export const Failed: Story = { args: { error: 'Demo failure message.' } };
