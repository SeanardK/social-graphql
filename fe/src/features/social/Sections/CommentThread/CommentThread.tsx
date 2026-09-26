import { NetworkStatus, type Reference } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { StatusMessage } from '@/components/StatusMessage';
import { readError } from '@/lib/errors';
import { CommentList } from '../../Components/CommentList';
import { ReplyForm } from '../../Components/ReplyForm';
import { addCommentDocument, commentsDocument } from '../../services/documents';

interface CachedPage {
  items: Reference[];
  nextCursor: string | null;
}

export function CommentThread({ postId }: { postId: string }) {
  const { data, error, networkStatus, fetchMore, refetch } = useQuery(commentsDocument, {
    variables: { postId, cursor: null },
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
  });
  const [add, adding] = useMutation(addCommentDocument, {
    update(cache, { data: result }) {
      if (!result) return;
      cache.modify<{ commentCount: number; comments: CachedPage }>({
        id: cache.identify({ __typename: 'Post', id: postId }),
        fields: {
          commentCount: (count) => (count as number) + 1,
          comments: (cached, { toReference }) => {
            const page = cached as CachedPage;
            const reference = toReference({ __typename: 'Comment', id: result.addComment.id });
            if (page.nextCursor || !reference) return page;
            return { ...page, items: [...page.items, reference] };
          },
        },
      });
    },
  });
  const page = data?.post.comments;
  const problem = adding.error ? readError(adding.error) : null;

  if (!page) {
    if (error) return <StatusMessage text={readError(error).message} onRetry={() => void refetch()} />;
    return <StatusMessage loading />;
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.25, py: 1.25 }}>
      <CommentList comments={page.items} />
      {page.nextCursor && (
        <Button
          size="small"
          color="inherit"
          disabled={networkStatus === NetworkStatus.fetchMore}
          onClick={() => void fetchMore({ variables: { cursor: page.nextCursor } }).catch(() => null)}
          sx={{ justifySelf: 'start' }}
        >
          Show more comments
        </Button>
      )}
      <ReplyForm
        pending={adding.loading}
        error={problem ? (problem.fields.body ?? problem.message) : undefined}
        onSubmit={async (body) => {
          const result = await add({ variables: { postId, body } }).catch(() => null);
          return Boolean(result?.data);
        }}
      />
    </Box>
  );
}
