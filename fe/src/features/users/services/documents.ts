import { gql, type TypedDocumentNode } from '@apollo/client';
import { postFields, type PostPage } from '@/features/posts';

export interface Person {
  __typename?: 'User';
  id: string;
  displayName: string;
  followerCount: number;
  isFollowing: boolean;
}

export interface Profile extends Person {
  createdAt: string;
  followingCount: number;
  isMe: boolean;
  posts: PostPage;
}

const personFields = gql`
  fragment PersonFields on User {
    id
    displayName
    followerCount
    isFollowing
  }
`;

export const profileDocument: TypedDocumentNode<{ user: Profile }, { id: string; cursor: string | null }> = gql`
  query Profile($id: ID!, $cursor: String) {
    user(id: $id) {
      ...PersonFields
      createdAt
      followingCount
      isMe
      posts(cursor: $cursor) {
        items {
          ...PostFields
        }
        nextCursor
      }
    }
  }
  ${personFields}
  ${postFields}
`;

export const suggestionsDocument: TypedDocumentNode<{ suggestedUsers: Person[] }> = gql`
  query Suggestions {
    suggestedUsers(limit: 5) {
      ...PersonFields
    }
  }
  ${personFields}
`;

export const followDocument: TypedDocumentNode<{ follow: Person }, { userId: string }> = gql`
  mutation Follow($userId: ID!) {
    follow(userId: $userId) {
      ...PersonFields
    }
  }
  ${personFields}
`;

export const unfollowDocument: TypedDocumentNode<{ unfollow: Person }, { userId: string }> = gql`
  mutation Unfollow($userId: ID!) {
    unfollow(userId: $userId) {
      ...PersonFields
    }
  }
  ${personFields}
`;
