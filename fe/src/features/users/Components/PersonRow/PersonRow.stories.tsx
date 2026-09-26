import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { FollowToggle } from '../FollowToggle';
import { PersonRow } from './PersonRow';

const meta = {
  title: 'Users/PersonRow',
  component: PersonRow,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    id: 'demo',
    name: 'Demo Eka',
    followers: 4,
    action: <FollowToggle name="Demo Eka" following={false} onToggle={() => undefined} />,
  },
} satisfies Meta<typeof PersonRow>;

export default meta;

export const Default: StoryObj<typeof meta> = {};

export const OneFollower: StoryObj<typeof meta> = { args: { followers: 1 } };
