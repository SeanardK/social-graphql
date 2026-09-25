import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputBase from '@mui/material/InputBase';
import { useId, useState, type FormEvent } from 'react';

const limit = 500;

interface ComposerFormProps {
  pending?: boolean;
  error?: string;
  onSubmit: (body: string) => Promise<boolean>;
}

export function ComposerForm({ pending, error, onSubmit }: ComposerFormProps) {
  const [body, setBody] = useState('');
  const noteId = useId();
  const left = limit - body.trim().length;
  const ready = body.trim().length > 0 && left >= 0 && !pending;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (ready && (await onSubmit(body))) setBody('');
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
      <InputBase
        multiline
        fullWidth
        minRows={2}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="What is on your mind?"
        inputProps={{ 'aria-label': 'Write a post', 'aria-describedby': noteId }}
        sx={{ fontSize: 16 }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1.5 }}>
        <Box
          id={noteId}
          aria-live={left < 50 ? 'polite' : 'off'}
          sx={{ mr: 'auto', fontSize: 13, color: error || left < 0 ? 'error.main' : 'text.secondary' }}
        >
          {error ?? (left < 0 ? `${-left} over the limit` : '')}
        </Box>
        <Box component="span" aria-hidden="true" sx={{ fontSize: 13, color: left < 0 ? 'error.main' : 'text.secondary' }}>
          {left}
        </Box>
        <Button type="submit" variant="contained" size="small" disabled={!ready}>
          {pending ? 'Posting' : 'Post'}
        </Button>
      </Box>
    </Box>
  );
}
