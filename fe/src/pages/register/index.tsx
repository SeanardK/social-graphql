import { Register } from '@/features/auth';
import { usePageTitle } from '@/hooks/usePageTitle';

export function RegisterPage() {
  usePageTitle('Create an account');
  return <Register />;
}
