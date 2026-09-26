import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { relativeTime } from '@/utils/relative-time';
import type { Comment } from '../../services/documents';

export function CommentList({ comments }: { comments: Comment[] }) {
  if (comments.length === 0) {
    return <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>No comments yet.</Typography>;
  }
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.25 }}>
      {comments.map((comment) => (
        <li key={comment.id}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'baseline' }}>
            <Link
              component={RouterLink}
              to={`/people/${comment.author.id}`}
              color="inherit"
              underline="hover"
              sx={{ fontWeight: 600 }}
            >
              {comment.author.displayName}
            </Link>
            <Box component="time" dateTime={comment.createdAt} sx={{ ml: 'auto', fontSize: 13, color: 'text.secondary' }}>
              {relativeTime(comment.createdAt)}
            </Box>
          </Box>
          <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{comment.body}</Typography>
        </li>
      ))}
    </Box>
  );
}
