import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { CommentList } from './CommentList';

const meta = {
  title: 'Social/CommentList',
  component: CommentList,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    comments: [
      {
        id: 'demo',
        body: 'Demo comment: which washer size was it?',
        createdAt: '2026-09-26T12:00:00Z',
        author: { id: 'demo-author', displayName: 'Demo Dewi' },
      },
    ],
  },
} satisfies Meta<typeof CommentList>;

export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Empty: StoryObj<typeof meta> = { args: { comments: [] } };
