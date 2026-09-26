import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { failure, renderApp, session, type Handlers } from '@/test/app';

const author = { __typename: 'User', id: 'u-budi', displayName: 'Demo Budi' };

const post = {
  __typename: 'Post',
  id: 'p1',
  body: 'a post',
  createdAt: new Date().toISOString(),
  likeCount: 0,
  likedByMe: false,
  commentCount: 1,
  author,
};

const comment = (id: string, body: string) => ({
  __typename: 'Comment',
  id,
  body,
  createdAt: new Date().toISOString(),
  author,
});

const thread = (items: unknown[], nextCursor: string | null = null) => ({
  data: { post: { __typename: 'Post', id: 'p1', comments: { __typename: 'CommentPage', items, nextCursor } } },
});

const start = (handlers: Handlers) =>
  renderApp('/', {
    Refresh: () => ({ data: { refresh: session() } }),
    Suggestions: () => ({ data: { suggestedUsers: [] } }),
    Feed: () => ({ data: { feed: { __typename: 'PostPage', items: [post], nextCursor: null } } }),
    ...handlers,
  });

describe('likes and comments', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('likes and unlikes', async () => {
    start({
      Like: () => ({ data: { like: { __typename: 'Post', id: 'p1', likeCount: 1, likedByMe: true } } }),
      Unlike: () => ({ data: { unlike: { __typename: 'Post', id: 'p1', likeCount: 0, likedByMe: false } } }),
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Like · 0' }));
    const liked = await screen.findByRole('button', { name: 'Liked · 1' });
    expect(liked).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(liked);
    expect(await screen.findByRole('button', { name: 'Like · 0' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('opens a thread and adds a comment at the end', async () => {
    const calls = start({
      Comments: () => thread([comment('c1', 'first one')]),
      AddComment: ({ variables }) => ({ data: { addComment: comment('c2', String(variables.body)) } }),
    });

    const toggle = await screen.findByRole('button', { name: 'Comments · 1' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(calls.Comments).toBeUndefined();
    await userEvent.click(toggle);

    expect(await screen.findByText('first one')).toBeInTheDocument();
    const box = screen.getByRole('textbox', { name: 'Write a comment' });
    await userEvent.type(box, 'second one');
    await userEvent.click(screen.getByRole('button', { name: 'Reply' }));

    expect(await screen.findByText('second one', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Comments · 2' })).toBeInTheDocument();
    expect(box).toHaveValue('');
  });

  it('loads more comments', async () => {
    start({
      Comments: ({ variables }) =>
        variables.cursor ? thread([comment('c2', 'later one')]) : thread([comment('c1', 'early one')], 'next'),
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Comments · 1' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Show more comments' }));

    expect(await screen.findByText('later one')).toBeInTheDocument();
    expect(screen.getByText('early one')).toBeInTheDocument();
  });

  it('keeps the draft when a comment is refused', async () => {
    start({
      Comments: () => thread([]),
      AddComment: () => failure('ERR_RATE_LIMITED', 'Too many requests.'),
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Comments · 1' }));
    const box = await screen.findByRole('textbox', { name: 'Write a comment' });
    await userEvent.type(box, 'hold on');
    await userEvent.click(screen.getByRole('button', { name: 'Reply' }));

    expect(await screen.findByText('Too many requests.')).toBeInTheDocument();
    expect(box).toHaveValue('hold on');
  });
});
