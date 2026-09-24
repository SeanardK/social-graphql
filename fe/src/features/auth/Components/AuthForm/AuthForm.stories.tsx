import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { AuthForm } from './AuthForm';

const meta = {
  title: 'Auth/AuthForm',
  component: AuthForm,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: { mode: 'sign-in', onSubmit: () => undefined },
} satisfies Meta<typeof AuthForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SignIn: Story = {};

export const Register: Story = { args: { mode: 'register' } };

export const Pending: Story = { args: { pending: true } };

export const Rejected: Story = {
  args: { fields: { password: 'Email or password is wrong.' }, message: 'Demo form level error.' },
};
