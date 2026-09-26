import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { failure, renderApp, session, type Handlers } from '@/test/app';

const post = (id: string, body: string, authorId = 'u-budi') => ({
  __typename: 'Post',
  id,
  body,
  createdAt: new Date().toISOString(),
  likeCount: 0,
  likedByMe: false,
  commentCount: 0,
  author: { __typename: 'User', id: authorId, displayName: authorId === 'u-ana' ? 'Demo Ana' : 'Demo Budi' },
});

const page = (items: unknown[], nextCursor: string | null = null) => ({
  __typename: 'PostPage',
  items,
  nextCursor,
});

const start = (handlers: Handlers) =>
  renderApp('/', {
    Refresh: () => ({ data: { refresh: session() } }),
    Suggestions: () => ({ data: { suggestedUsers: [] } }),
    ...handlers,
  });

describe('home feed', () => {
  afterEach(() => vi.unstubAllGlobals());

  const bodies = () => screen.getAllByRole('article').map((article) => article.textContent);

  it('invites a first post when the feed is empty', async () => {
    start({ Feed: () => ({ data: { feed: page([]) } }) });
    expect(await screen.findByText('Nothing here yet')).toBeInTheDocument();
  });

  it('appends older posts', async () => {
    const calls = start({
      Feed: ({ variables }) => ({
        data: { feed: variables.cursor ? page([post('p2', 'older')]) : page([post('p1', 'newer')], 'next') },
      }),
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Show older posts' }));

    expect(await screen.findByText('older')).toBeInTheDocument();
    expect(screen.getByText('newer')).toBeInTheDocument();
    expect(calls.Feed?.map((call) => call.variables.cursor)).toEqual([null, 'next']);
    expect(screen.queryByRole('button', { name: 'Show older posts' })).not.toBeInTheDocument();
  });

  it('puts a new post on top and clears the composer', async () => {
    start({
      Feed: () => ({ data: { feed: page([post('p1', 'earlier')]) } }),
      CreatePost: ({ variables }) => ({ data: { createPost: post('p9', String(variables.body), 'u-ana') } }),
    });
    await screen.findByText('earlier');

    const box = screen.getByRole('textbox', { name: 'Write a post' });
    await userEvent.type(box, 'brand new');
    await userEvent.click(screen.getByRole('button', { name: 'Post' }));

    await screen.findByText('brand new', { selector: 'p' });
    expect(bodies()[0]).toContain('brand new');
    expect(box).toHaveValue('');
  });

  it('keeps the draft when posting fails', async () => {
    start({
      Feed: () => ({ data: { feed: page([]) } }),
      CreatePost: () => failure('ERR_RATE_LIMITED', 'Too many requests.'),
    });
    const box = await screen.findByRole('textbox', { name: 'Write a post' });
    await userEvent.type(box, 'keep me');
    await userEvent.click(screen.getByRole('button', { name: 'Post' }));

    expect(await screen.findByText('Too many requests.')).toBeInTheDocument();
    expect(box).toHaveValue('keep me');
  });

  it('offers delete only on own posts and asks first', async () => {
    const calls = start({
      Feed: () => ({ data: { feed: page([post('p1', 'mine', 'u-ana'), post('p2', 'theirs')]) } }),
      DeletePost: () => ({ data: { deletePost: 'p1' } }),
    });
    await screen.findByText('mine');
    const [mine, theirs] = screen.getAllByRole('article');
    expect(within(theirs!).queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();

    await userEvent.click(within(mine!).getByRole('button', { name: 'Delete' }));
    expect(calls.DeletePost).toBeUndefined();
    await userEvent.click(screen.getByRole('button', { name: 'Delete post' }));

    await vi.waitFor(() => expect(screen.queryByText('mine')).not.toBeInTheDocument());
    expect(screen.getByText('theirs')).toBeInTheDocument();
  });

  it('can retry a failed load', async () => {
    let attempts = 0;
    start({
      Feed: () => (attempts++ ? { data: { feed: page([post('p1', 'back again')]) } } : failure('ERR_INTERNAL')),
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('back again')).toBeInTheDocument();
  });
});
