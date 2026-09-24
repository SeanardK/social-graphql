import { useApolloClient } from '@apollo/client/react';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { onSessionEnd, refreshSession, setAccessToken, type SessionPayload } from '@/lib/session';
import { SessionContext, type Session, type SessionState } from './hooks/useSession';
import { logoutDocument } from './services/documents';

export function SessionProvider({ children }: { children: ReactNode }) {
  const client = useApolloClient();
  const [state, setState] = useState<SessionState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    refreshSession().then(
      (viewer) => {
        if (active) setState(viewer ? { status: 'signed-in', viewer } : { status: 'signed-out' });
      },
      () => {
        if (active) setState({ status: 'unreachable' });
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(
    () =>
      onSessionEnd(() => {
        setState({ status: 'signed-out' });
        void client.clearStore();
      }),
    [client],
  );

  const start = useCallback(({ accessToken, account }: SessionPayload) => {
    setAccessToken(accessToken);
    setState({ status: 'signed-in', viewer: account });
  }, []);

  const signOut = useCallback(async () => {
    await client.mutate({ mutation: logoutDocument });
    setAccessToken(null);
    setState({ status: 'signed-out' });
    await client.clearStore();
  }, [client]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }, []);

  const session = useMemo<Session>(() => ({ state, start, signOut, retry }), [state, start, signOut, retry]);

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
