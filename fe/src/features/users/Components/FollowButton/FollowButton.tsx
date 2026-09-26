import { useMutation } from '@apollo/client/react';
import type { ApolloCache } from '@apollo/client';
import { followDocument, unfollowDocument, type Person } from '../../services/documents';
import { FollowToggle } from '../FollowToggle';

export function FollowButton({ person, viewerId }: { person: Person; viewerId: string }) {
  const refreshLists = (cache: ApolloCache) => {
    cache.evict({ id: 'ROOT_QUERY', fieldName: 'feed' });
    cache.evict({ id: 'ROOT_QUERY', fieldName: 'suggestedUsers' });
    cache.evict({ id: cache.identify({ __typename: 'User', id: viewerId }), fieldName: 'followingCount' });
    cache.gc();
  };
  const [follow, followState] = useMutation(followDocument, { update: refreshLists });
  const [unfollow, unfollowState] = useMutation(unfollowDocument, { update: refreshLists });

  const toggle = () => {
    const run = person.isFollowing ? unfollow : follow;
    void run({ variables: { userId: person.id } }).catch(() => null);
  };

  return (
    <FollowToggle
      name={person.displayName}
      following={person.isFollowing}
      pending={followState.loading || unfollowState.loading}
      onToggle={toggle}
    />
  );
}
