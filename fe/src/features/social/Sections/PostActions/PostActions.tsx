import { useMutation } from '@apollo/client/react';
import Box from '@mui/material/Box';
import { useId, useState } from 'react';
import { ActionButton } from '../../Components/ActionButton';
import { LikeToggle } from '../../Components/LikeToggle';
import { likeDocument, unlikeDocument } from '../../services/documents';
import { CommentThread } from '../CommentThread';

interface PostActionsProps {
  postId: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
}

export function PostActions({ postId, likeCount, likedByMe, commentCount }: PostActionsProps) {
  const [open, setOpen] = useState(false);
  const threadId = useId();
  const [like, liking] = useMutation(likeDocument);
  const [unlike, unliking] = useMutation(unlikeDocument);

  const toggle = () => {
    const run = likedByMe ? unlike : like;
    void run({ variables: { postId } }).catch(() => null);
  };

  return (
    <>
      <LikeToggle count={likeCount} liked={likedByMe} pending={liking.loading || unliking.loading} onToggle={toggle} />
      <ActionButton
        active={open}
        aria-expanded={open}
        aria-controls={open ? threadId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        Comments · {commentCount}
      </ActionButton>
      {open && (
        <Box id={threadId} sx={{ order: 3, width: '100%', borderTop: 1, borderColor: 'divider', mt: 0.5 }}>
          <CommentThread postId={postId} />
        </Box>
      )}
    </>
  );
}
