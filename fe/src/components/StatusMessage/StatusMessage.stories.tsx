import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusMessage } from './StatusMessage';

const meta = { title: 'Components/StatusMessage', component: StatusMessage } satisfies Meta<typeof StatusMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = { args: { title: 'No posts yet', text: 'Demo empty state.' } };

export const Loading: Story = { args: { loading: true } };

export const Failed: Story = {
  args: { title: 'Could not load', text: 'Demo failure message.', onRetry: () => undefined },
};
