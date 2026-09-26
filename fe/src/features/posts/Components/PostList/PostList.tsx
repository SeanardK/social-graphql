import { useMutation } from '@apollo/client/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { PostActions } from '@/features/social';
import { readError } from '@/lib/errors';
import { deletePostDocument } from '../../services/documents';
import type { Post } from '../../types';
import { PostItem } from '../PostItem';

interface PostListProps {
  posts: Post[];
  viewerId: string;
  hasMore: boolean;
  loadingMore?: boolean;
  onMore: () => void;
}

function PostEntry({ post, own }: { post: Post; own: boolean }) {
  const [remove, { loading, error }] = useMutation(deletePostDocument, {
    variables: { id: post.id },
    update(cache) {
      cache.evict({ id: cache.identify({ __typename: 'Post', id: post.id }) });
      cache.gc();
    },
  });

  return (
    <PostItem
      post={post}
      canDelete={own}
      deleting={loading}
      error={error ? readError(error).message : undefined}
      onDelete={() => void remove().catch(() => null)}
    >
      <PostActions
        postId={post.id}
        likeCount={post.likeCount}
        likedByMe={post.likedByMe}
        commentCount={post.commentCount}
      />
    </PostItem>
  );
}

export function PostList({ posts, viewerId, hasMore, loadingMore, onMore }: PostListProps) {
  return (
    <>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {posts.map((post) => (
          <li key={post.id}>
            <PostEntry post={post} own={post.author.id === viewerId} />
          </li>
        ))}
      </Box>
      {hasMore && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <Button variant="outlined" color="inherit" disabled={loadingMore} onClick={onMore}>
            {loadingMore ? 'Loading' : 'Show older posts'}
          </Button>
        </Box>
      )}
    </>
  );
}
