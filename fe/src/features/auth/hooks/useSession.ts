import { createContext, useContext } from 'react';
import type { SessionPayload, Viewer } from '@/lib/session';

export type SessionState =
  | { status: 'loading' }
  | { status: 'unreachable' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; viewer: Viewer };

export interface Session {
  state: SessionState;
  start: (payload: SessionPayload) => void;
  signOut: () => Promise<void>;
  retry: () => void;
}

export const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('SessionProvider is missing.');
  return session;
}

export function useViewer(): Viewer {
  const { state } = useSession();
  if (state.status !== 'signed-in') throw new Error('No viewer.');
  return state.viewer;
}
