import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { FormEvent } from 'react';
import { Link as RouterLink } from 'react-router';
import { Brand } from '@/components/Brand';

export type AuthValues = Record<'email' | 'password' | 'displayName', string>;

interface AuthFormProps {
  mode: 'sign-in' | 'register';
  pending?: boolean;
  fields?: Record<string, string>;
  message?: string;
  onSubmit: (values: AuthValues) => void;
}

const copy = {
  'sign-in': { title: 'Sign in', other: '/register', prompt: 'New here?', action: 'Create an account' },
  register: { title: 'Create an account', other: '/sign-in', prompt: 'Already registered?', action: 'Sign in' },
};

export function AuthForm({ mode, pending, fields = {}, message, onSubmit }: AuthFormProps) {
  const { title, other, prompt, action } = copy[mode];

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? '');
    onSubmit({ email: read('email'), password: read('password'), displayName: read('displayName') });
  };

  const field = (name: keyof AuthValues, label: string, type: string, autoComplete: string) => (
    <TextField
      id={name}
      name={name}
      label={label}
      type={type}
      autoComplete={autoComplete}
      required
      fullWidth
      size="small"
      error={Boolean(fields[name])}
      helperText={fields[name]}
    />
  );

  return (
    <Box component="main" sx={{ maxWidth: 360, mx: 'auto', px: 2, pt: '12vh', pb: 4 }}>
      <Brand />
      <Typography component="h1" sx={{ fontSize: 22, fontWeight: 600, mt: 2, mb: 2.5 }}>
        {title}
      </Typography>
      <Box component="form" onSubmit={submit} noValidate sx={{ display: 'grid', gap: 2 }}>
        {message && <Alert severity="error">{message}</Alert>}
        {mode === 'register' && field('displayName', 'Name', 'text', 'name')}
        {field('email', 'Email', 'email', 'email')}
        {field('password', 'Password', 'password', mode === 'register' ? 'new-password' : 'current-password')}
        <Button type="submit" variant="contained" disabled={pending} sx={{ minHeight: 40 }}>
          {pending ? 'Please wait' : title}
        </Button>
      </Box>
      <Typography sx={{ mt: 2, color: 'text.secondary' }}>
        {prompt}{' '}
        <Link component={RouterLink} to={other}>
          {action}
        </Link>
      </Typography>
    </Box>
  );
}
