import { SignIn } from '@/features/auth';
import { usePageTitle } from '@/hooks/usePageTitle';

export function SignInPage() {
  usePageTitle('Sign in');
  return <SignIn />;
}
