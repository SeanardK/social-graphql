import type { Meta, StoryObj } from '@storybook/react-vite';
import { FollowToggle } from './FollowToggle';

const meta = {
  title: 'Users/FollowToggle',
  component: FollowToggle,
  args: { name: 'Demo Budi', following: false, onToggle: () => undefined },
} satisfies Meta<typeof FollowToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NotFollowing: Story = {};

export const Following: Story = { args: { following: true } };

export const Pending: Story = { args: { pending: true } };
