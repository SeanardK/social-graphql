import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useId, useState, type ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { Avatar } from '@/components/Avatar';
import { relativeTime } from '@/utils/relative-time';
import type { Post } from '../../types';

interface PostItemProps {
  post: Post;
  canDelete?: boolean;
  deleting?: boolean;
  error?: string;
  onDelete?: () => void;
  children?: ReactNode;
}

export function PostItem({ post, canDelete, deleting, error, onDelete, children }: PostItemProps) {
  const [confirming, setConfirming] = useState(false);
  const titleId = useId();

  return (
    <Box
      component="article"
      aria-label={`Post by ${post.author.displayName}`}
      sx={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: '36px minmax(0, 1fr)',
        columnGap: 1.5,
        px: 2,
        pt: 1.75,
        pb: 1,
        borderBottom: 1,
        borderColor: 'divider',
        '&::before': {
          content: '""',
          position: 'absolute',
          left: 33,
          top: 58,
          bottom: 10,
          width: 2,
          bgcolor: '#75756c',
        },
      }}
    >
      <Avatar name={post.author.displayName} />
      <Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'baseline' }}>
          <Typography component="h2" sx={{ fontSize: 15, fontWeight: 600 }}>
            <Link component={RouterLink} to={`/people/${post.author.id}`} color="inherit" underline="hover">
              {post.author.displayName}
            </Link>
          </Typography>
          <Box component="time" dateTime={post.createdAt} sx={{ ml: 'auto', fontSize: 13, color: 'text.secondary' }}>
            {relativeTime(post.createdAt)}
          </Box>
        </Box>
        <Typography sx={{ fontSize: 16, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.body}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2.5, alignItems: 'center', mt: 0.5 }}>
          {canDelete && (
            <Button
              size="small"
              color="inherit"
              disabled={deleting}
              onClick={() => setConfirming(true)}
              sx={{ order: 2, ml: 'auto', p: 0, minHeight: 32, color: 'text.secondary', fontWeight: 400 }}
            >
              Delete
            </Button>
          )}
          {children}
        </Box>
        {error && (
          <Typography role="alert" sx={{ color: 'error.main', fontSize: 13 }}>
            {error}
          </Typography>
        )}
      </Box>
      <Dialog open={confirming} onClose={() => setConfirming(false)} aria-labelledby={titleId}>
        <DialogTitle id={titleId}>Delete this post?</DialogTitle>
        <DialogContent>
          <DialogContentText>Its comments go with it. This cannot be undone.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setConfirming(false)}>
            Keep it
          </Button>
          <Button
            color="error"
            variant="outlined"
            onClick={() => {
              setConfirming(false);
              onDelete?.();
            }}
          >
            Delete post
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
