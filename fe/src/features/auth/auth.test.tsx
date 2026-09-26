import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { failure, renderApp, session } from '@/test/app';

const signedOut = () => failure('ERR_UNAUTHORIZED');
const home = {
  Feed: () => ({ data: { feed: { __typename: 'PostPage', items: [], nextCursor: null } } }),
  Suggestions: () => ({ data: { suggestedUsers: [] } }),
};

describe('auth screens', () => {
  afterEach(() => vi.unstubAllGlobals());

  const fill = async (label: RegExp, value: string) => userEvent.type(screen.getByLabelText(label), value);

  it('sends a visitor to sign in and lets them in', async () => {
    const calls = renderApp('/', {
      Refresh: signedOut,
      Login: () => ({ data: { login: session() } }),
      ...home,
    });

    await screen.findByRole('heading', { name: 'Sign in' });
    expect(window.location.pathname).toBe('/sign-in');
    await fill(/^Email/, 'ana@example.test');
    await fill(/^Password/, 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeInTheDocument();
    expect(calls.Login?.[0]?.variables).toEqual({
      input: { email: 'ana@example.test', password: 'password123' },
    });
  });

  it('shows a wrong password on the field without trying to renew', async () => {
    const calls = renderApp('/sign-in', {
      Refresh: signedOut,
      Login: () => failure('ERR_UNAUTHORIZED', 'Email or password is wrong.'),
    });

    await screen.findByRole('heading', { name: 'Sign in' });
    await fill(/^Email/, 'ana@example.test');
    await fill(/^Password/, 'nope');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Email or password is wrong.')).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password/)).toHaveAccessibleDescription('Email or password is wrong.');
    expect(calls.Refresh).toHaveLength(1);
  });

  it('maps server validation onto the register fields', async () => {
    renderApp('/register', {
      Refresh: signedOut,
      Register: () => failure('ERR_VALIDATION', 'Check.', { displayName: 'Use at least 2 characters.' }),
    });

    await screen.findByRole('heading', { name: 'Create an account' });
    await userEvent.click(screen.getByRole('button', { name: 'Create an account' }));

    expect(await screen.findByText('Use at least 2 characters.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('restores a session once and signs out', async () => {
    const calls = renderApp('/', {
      Refresh: () => ({ data: { refresh: session() } }),
      Logout: () => ({ data: { logout: true } }),
      ...home,
    });

    await screen.findByRole('heading', { name: 'Home' });
    await userEvent.click(screen.getAllByRole('button', { name: 'Sign out' })[0]!);

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(calls.Refresh).toHaveLength(1);
    expect(calls.Logout?.[0]?.authorization).toBe('Bearer token-1');
  });

  it('offers a retry when the server cannot be reached', async () => {
    renderApp('/', {});
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
