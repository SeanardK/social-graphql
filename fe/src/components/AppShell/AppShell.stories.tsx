import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { AppShell } from './AppShell';

const meta = {
  title: 'Components/AppShell',
  component: AppShell,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: { layout: 'fullscreen' },
  args: {
    items: [{ to: '/', label: 'Home' }],
    onSignOut: () => undefined,
    children: (
      <Typography component="h1" variant="h1" sx={{ p: 2 }}>
        Demo page
      </Typography>
    ),
  },
} satisfies Meta<typeof AppShell>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
