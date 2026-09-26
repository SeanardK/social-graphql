import { NetworkStatus } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { StatusMessage } from '@/components/StatusMessage';
import { PostList } from '@/features/posts';
import { usePageTitle } from '@/hooks/usePageTitle';
import { readError } from '@/lib/errors';
import { FollowButton } from '../../Components/FollowButton';
import { ProfileHeader } from '../../Components/ProfileHeader';
import { profileDocument } from '../../services/documents';

export function Profile({ userId, viewerId }: { userId: string; viewerId: string }) {
  const { data, error, networkStatus, fetchMore, refetch } = useQuery(profileDocument, {
    variables: { id: userId, cursor: null },
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
  });
  const person = data?.user;
  usePageTitle(person?.displayName ?? 'Profile');

  if (!person) {
    if (!error) return <StatusMessage loading />;
    const problem = readError(error);
    if (problem.code === 'ERR_NOT_FOUND') {
      return <StatusMessage title="This person was not found" text="The link may be old or mistyped." />;
    }
    return <StatusMessage title="Could not load this profile" text={problem.message} onRetry={() => void refetch()} />;
  }

  const { items, nextCursor } = person.posts;

  return (
    <>
      <ProfileHeader
        name={person.displayName}
        followers={person.followerCount}
        following={person.followingCount}
        joinedAt={person.createdAt}
        action={person.isMe ? undefined : <FollowButton person={person} viewerId={viewerId} />}
      />
      {items.length === 0 && !nextCursor ? (
        <StatusMessage
          title="No posts yet"
          text={person.isMe ? 'What you write shows up here.' : `${person.displayName} has not written anything yet.`}
        />
      ) : (
        <PostList
          posts={items}
          viewerId={viewerId}
          hasMore={Boolean(nextCursor)}
          loadingMore={networkStatus === NetworkStatus.fetchMore}
          onMore={() => void fetchMore({ variables: { cursor: nextCursor } }).catch(() => null)}
        />
      )}
    </>
  );
}
