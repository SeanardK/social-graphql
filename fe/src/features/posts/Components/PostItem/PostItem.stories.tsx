import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { PostItem } from './PostItem';

const meta = {
  title: 'Posts/PostItem',
  component: PostItem,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    post: {
      id: 'demo',
      body: 'Demo post: finally fixed the leaking tap in the kitchen.',
      createdAt: '2026-09-25T12:00:00Z',
      likeCount: 0,
      likedByMe: false,
      commentCount: 0,
      author: { id: 'demo-author', displayName: 'Demo Budi' },
    },
  },
} satisfies Meta<typeof PostItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Own: Story = { args: { canDelete: true } };

export const Deleting: Story = { args: { canDelete: true, deleting: true } };

export const Failed: Story = { args: { canDelete: true, error: 'Demo failure message.' } };
