import { useMutation } from '@apollo/client/react';
import { readError } from '@/lib/errors';
import { AuthForm, type AuthValues } from '../../Components/AuthForm';
import { useSession } from '../../hooks/useSession';
import { registerDocument } from '../../services/documents';

export function Register() {
  const { start } = useSession();
  const [register, { loading, error }] = useMutation(registerDocument);
  const problem = error ? readError(error) : null;
  const taken = problem?.code === 'ERR_CONFLICT';

  const submit = async (values: AuthValues) => {
    const result = await register({ variables: { input: values } }).catch(() => null);
    if (result?.data) start(result.data.register);
  };

  return (
    <AuthForm
      mode="register"
      pending={loading}
      fields={taken ? { email: problem.message } : problem?.fields}
      message={problem && !taken && problem.code !== 'ERR_VALIDATION' ? problem.message : undefined}
      onSubmit={(values) => void submit(values)}
    />
  );
}
