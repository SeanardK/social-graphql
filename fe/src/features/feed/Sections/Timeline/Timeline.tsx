import { NetworkStatus } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { StatusMessage } from '@/components/StatusMessage';
import { PostList } from '@/features/posts';
import { readError } from '@/lib/errors';
import { feedDocument } from '../../services/documents';

export function Timeline({ viewerId }: { viewerId: string }) {
  const { data, error, networkStatus, fetchMore, refetch } = useQuery(feedDocument, {
    variables: { cursor: null },
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
  });
  const page = data?.feed;

  if (!page) {
    if (error) {
      return (
        <StatusMessage title="Could not load your feed" text={readError(error).message} onRetry={() => void refetch()} />
      );
    }
    return <StatusMessage loading />;
  }

  if (page.items.length === 0 && !page.nextCursor) {
    return <StatusMessage title="Nothing here yet" text="Write a post, or follow someone to see theirs." />;
  }

  return (
    <PostList
      posts={page.items}
      viewerId={viewerId}
      hasMore={Boolean(page.nextCursor)}
      loadingMore={networkStatus === NetworkStatus.fetchMore}
      onMore={() => void fetchMore({ variables: { cursor: page.nextCursor } }).catch(() => null)}
    />
  );
}
