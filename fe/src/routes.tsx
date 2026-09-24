import { Navigate, Outlet, Route, Routes } from 'react-router';
import { AppShell } from '@/components/AppShell';
import { StatusMessage } from '@/components/StatusMessage';
import { useSession } from '@/features/auth';
import { HomePage } from '@/pages/home';
import { NotFoundPage } from '@/pages/not-found';
import { RegisterPage } from '@/pages/register';
import { SignInPage } from '@/pages/sign-in';

function SignedIn() {
  const { state, signOut } = useSession();
  if (state.status !== 'signed-in') return <Navigate to="/sign-in" replace />;
  return (
    <AppShell items={[{ to: '/', label: 'Home' }]} onSignOut={() => void signOut()}>
      <Outlet />
    </AppShell>
  );
}

function GuestOnly() {
  const { state } = useSession();
  return state.status === 'signed-in' ? <Navigate to="/" replace /> : <Outlet />;
}

export function AppRoutes() {
  const { state, retry } = useSession();
  if (state.status === 'loading') return <StatusMessage loading />;
  if (state.status === 'unreachable') {
    return <StatusMessage title="Cannot reach the server" text="Check your connection." onRetry={retry} />;
  }
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<SignedIn />}>
        <Route index element={<HomePage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
