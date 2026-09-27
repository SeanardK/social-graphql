import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { failure, renderApp, session, type Handlers } from '@/test/app';

const person = (over: Record<string, unknown> = {}) => ({
  __typename: 'User',
  id: 'u-budi',
  displayName: 'Demo Budi',
  followerCount: 0,
  isFollowing: false,
  ...over,
});

const profile = (over: Record<string, unknown> = {}) => ({
  ...person(),
  createdAt: '2026-09-01T00:00:00Z',
  followingCount: 0,
  isMe: false,
  posts: { __typename: 'PostPage', items: [], nextCursor: null },
  ...over,
});

const start = (path: string, handlers: Handlers) =>
  renderApp(path, {
    Refresh: () => ({ data: { refresh: session() } }),
    Suggestions: () => ({ data: { suggestedUsers: [] } }),
    Feed: () => ({ data: { feed: { __typename: 'PostPage', items: [], nextCursor: null } } }),
    ...handlers,
  });

describe('profiles and following', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('follows from a profile and updates the count', async () => {
    const calls = start('/people/u-budi', {
      Profile: () => ({ data: { user: profile() } }),
      Follow: () => ({ data: { follow: person({ followerCount: 1, isFollowing: true }) } }),
    });

    const toggle = await screen.findByRole('button', { name: 'Follow Demo Budi' });
    expect(toggle).toHaveTextContent('Follow');
    await userEvent.click(toggle);

    await vi.waitFor(() => expect(toggle).toHaveAccessibleName('Following Demo Budi'));
    expect(toggle).toHaveTextContent('Following');
    expect(screen.getByText('follower', { exact: false })).toHaveTextContent('1 follower');
    expect(calls.Follow?.[0]?.variables).toEqual({ userId: 'u-budi' });
    expect(document.title).toBe('Demo Budi - Feed');
  });

  it('has no follow button on your own profile', async () => {
    start('/people/u-ana', {
      Profile: () => ({ data: { user: profile({ id: 'u-ana', displayName: 'Demo Ana', isMe: true }) } }),
    });
    await screen.findByRole('heading', { name: 'Demo Ana', level: 1 });
    expect(screen.queryByRole('button', { name: /^Follow Demo Ana/ })).not.toBeInTheDocument();
  });

  it('says when a profile does not exist', async () => {
    start('/people/nobody', { Profile: () => failure('ERR_NOT_FOUND') });
    expect(await screen.findByText('This person was not found')).toBeInTheDocument();
  });

  it('removes a suggestion once followed and reloads the feed', async () => {
    let followed = false;
    const calls = start('/', {
      Suggestions: () => ({ data: { suggestedUsers: followed ? [] : [person()] } }),
      Follow: () => {
        followed = true;
        return { data: { follow: person({ followerCount: 1, isFollowing: true }) } };
      },
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Follow Demo Budi' }));

    expect(await screen.findByText('You follow everyone here.')).toBeInTheDocument();
    await vi.waitFor(() => expect(calls.Feed!.length).toBeGreaterThan(1));
  });
});
