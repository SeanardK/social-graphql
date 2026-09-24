export interface Viewer {
  email: string;
  user: { id: string; displayName: string };
}

export interface SessionPayload {
  accessToken: string;
  account: Viewer;
}

const refreshMutation = `mutation Refresh {
  refresh { accessToken account { email user { id displayName } } }
}`;

let accessToken: string | null = null;
let pending: Promise<Viewer | null> | null = null;
const endListeners = new Set<() => void>();

export const getAccessToken = () => accessToken;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export function onSessionEnd(listener: () => void) {
  endListeners.add(listener);
  return () => {
    endListeners.delete(listener);
  };
}

export function endSession() {
  accessToken = null;
  endListeners.forEach((listener) => listener());
}

async function requestRefresh(): Promise<Viewer | null> {
  const response = await fetch('/graphql', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ operationName: 'Refresh', query: refreshMutation }),
  });
  const body = (await response.json()) as {
    data?: { refresh: SessionPayload } | null;
    errors?: { extensions?: { code?: string } }[];
  };
  if (body.data?.refresh) {
    accessToken = body.data.refresh.accessToken;
    return body.data.refresh.account;
  }
  if (body.errors?.[0]?.extensions?.code !== 'ERR_UNAUTHORIZED') throw new Error('Session check failed.');
  accessToken = null;
  return null;
}

export function refreshSession(): Promise<Viewer | null> {
  pending ??= (
    navigator.locks
      ? (navigator.locks.request('feed-refresh', requestRefresh) as Promise<Viewer | null>)
      : requestRefresh()
  ).finally(() => {
    pending = null;
  });
  return pending;
}
