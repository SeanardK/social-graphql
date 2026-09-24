import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { App } from '@/App';
import { setAccessToken } from '@/lib/session';

export interface Call {
  variables: Record<string, unknown>;
  authorization: string | null;
}

type Reply = { data?: unknown; errors?: unknown[] };
export type Handlers = Record<string, (call: Call) => Reply>;

export const viewer = { email: 'ana@example.test', user: { id: 'u-ana', displayName: 'Demo Ana' } };

export const session = (token = 'token-1') => ({ accessToken: token, account: viewer });

export const failure = (code: string, message = 'Demo failure.', fields?: Record<string, string>): Reply => ({
  errors: [{ message, extensions: fields ? { code, fields } : { code } }],
});

export function renderApp(path: string, handlers: Handlers) {
  const calls: Record<string, Call[]> = {};
  setAccessToken(null);
  window.history.pushState({}, '', path);
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    const { operationName, variables = {} } = JSON.parse(String(init.body));
    const call = { variables, authorization: new Headers(init.headers).get('authorization') };
    (calls[operationName] ??= []).push(call);
    const handler = handlers[operationName];
    if (!handler) throw new Error(`No handler for ${operationName}`);
    return new Response(JSON.stringify(handler(call)), { headers: { 'content-type': 'application/json' } });
  });
  render(<App />);
  return calls;
}
