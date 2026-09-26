import type { Meta, StoryObj } from '@storybook/react-vite';
import { LikeToggle } from './LikeToggle';

const meta = {
  title: 'Social/LikeToggle',
  component: LikeToggle,
  args: { count: 3, liked: false, onToggle: () => undefined },
} satisfies Meta<typeof LikeToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NotLiked: Story = {};

export const Liked: Story = { args: { liked: true } };

export const Pending: Story = { args: { pending: true } };
