import { useMutation } from '@apollo/client/react';
import { readError } from '@/lib/errors';
import { AuthForm, type AuthValues } from '../../Components/AuthForm';
import { useSession } from '../../hooks/useSession';
import { loginDocument } from '../../services/documents';

export function SignIn() {
  const { start } = useSession();
  const [login, { loading, error }] = useMutation(loginDocument);
  const problem = error ? readError(error) : null;
  const wrong = problem?.code === 'ERR_UNAUTHORIZED';

  const submit = async ({ email, password }: AuthValues) => {
    const result = await login({ variables: { input: { email, password } } }).catch(() => null);
    if (result?.data) start(result.data.login);
  };

  return (
    <AuthForm
      mode="sign-in"
      pending={loading}
      fields={wrong ? { password: problem.message } : problem?.fields}
      message={problem && !wrong && problem.code !== 'ERR_VALIDATION' ? problem.message : undefined}
      onSubmit={(values) => void submit(values)}
    />
  );
}
