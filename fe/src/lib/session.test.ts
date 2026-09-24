import { gql } from '@apollo/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApolloClient } from './apollo';
import { onSessionEnd, setAccessToken } from './session';

const query = gql`
  query Secret {
    secret
  }
`;

const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });
const unauthorized = { errors: [{ message: 'Sign in.', extensions: { code: 'ERR_UNAUTHORIZED' } }] };

describe('token renewal', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    setAccessToken(null);
  });

  const stub = (refresh: unknown) => {
    const seen: string[] = [];
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      const { operationName } = JSON.parse(String(init.body));
      const token = new Headers(init.headers).get('authorization');
      seen.push(`${operationName} ${token}`);
      if (operationName === 'Refresh') return reply(refresh);
      return reply(token === 'Bearer fresh' ? { data: { secret: 'ok' } } : unauthorized);
    });
    return seen;
  };

  it('renews once for concurrent requests and replays them', async () => {
    setAccessToken('stale');
    const seen = stub({ data: { refresh: { accessToken: 'fresh', account: {} } } });
    const client = createApolloClient();
    const ask = () => client.query({ query, fetchPolicy: 'no-cache' });

    const results = await Promise.all([ask(), ask()]);

    expect(results.map((result) => result.data)).toEqual([{ secret: 'ok' }, { secret: 'ok' }]);
    expect(seen.filter((entry) => entry.startsWith('Refresh'))).toHaveLength(1);
  });

  it('ends the session when renewal is refused', async () => {
    setAccessToken('stale');
    stub(unauthorized);
    const ended = vi.fn();
    const stop = onSessionEnd(ended);

    await expect(createApolloClient().query({ query, fetchPolicy: 'no-cache' })).rejects.toThrow();

    expect(ended).toHaveBeenCalledOnce();
    stop();
  });
});
