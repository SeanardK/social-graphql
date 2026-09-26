import type { Meta, StoryObj } from '@storybook/react-vite';
import { FollowToggle } from '../FollowToggle';
import { ProfileHeader } from './ProfileHeader';

const meta = {
  title: 'Users/ProfileHeader',
  component: ProfileHeader,
  args: { name: 'Demo Budi', followers: 12, following: 5, joinedAt: '2026-09-01T00:00:00Z' },
} satisfies Meta<typeof ProfileHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Own: Story = {};

export const Someone: Story = {
  args: { action: <FollowToggle name="Demo Budi" following onToggle={() => undefined} /> },
};
