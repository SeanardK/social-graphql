import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useState, type FormEvent } from 'react';

interface ReplyFormProps {
  pending?: boolean;
  error?: string;
  onSubmit: (body: string) => Promise<boolean>;
}

export function ReplyForm({ pending, error, onSubmit }: ReplyFormProps) {
  const [body, setBody] = useState('');
  const ready = body.trim().length > 0 && !pending;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (ready && (await onSubmit(body))) setBody('');
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
      <TextField
        size="small"
        fullWidth
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Write a comment"
        error={Boolean(error)}
        helperText={error}
        slotProps={{ htmlInput: { 'aria-label': 'Write a comment', maxLength: 300 } }}
      />
      <Button type="submit" variant="outlined" color="inherit" disabled={!ready} sx={{ minHeight: 40 }}>
        Reply
      </Button>
    </Box>
  );
}
