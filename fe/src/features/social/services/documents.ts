import { gql, type TypedDocumentNode } from '@apollo/client';

export interface Comment {
  __typename?: 'Comment';
  id: string;
  body: string;
  createdAt: string;
  author: { __typename?: 'User'; id: string; displayName: string };
}

export interface CommentPage {
  __typename?: 'CommentPage';
  items: Comment[];
  nextCursor: string | null;
}

export interface LikeState {
  __typename?: 'Post';
  id: string;
  likeCount: number;
  likedByMe: boolean;
}

const commentFields = gql`
  fragment CommentFields on Comment {
    id
    body
    createdAt
    author {
      id
      displayName
    }
  }
`;

export const likeDocument: TypedDocumentNode<{ like: LikeState }, { postId: string }> = gql`
  mutation Like($postId: ID!) {
    like(postId: $postId) {
      id
      likeCount
      likedByMe
    }
  }
`;

export const unlikeDocument: TypedDocumentNode<{ unlike: LikeState }, { postId: string }> = gql`
  mutation Unlike($postId: ID!) {
    unlike(postId: $postId) {
      id
      likeCount
      likedByMe
    }
  }
`;

export const commentsDocument: TypedDocumentNode<
  { post: { __typename?: 'Post'; id: string; comments: CommentPage } },
  { postId: string; cursor: string | null }
> = gql`
  query Comments($postId: ID!, $cursor: String) {
    post(id: $postId) {
      id
      comments(cursor: $cursor) {
        items {
          ...CommentFields
        }
        nextCursor
      }
    }
  }
  ${commentFields}
`;

export const addCommentDocument: TypedDocumentNode<{ addComment: Comment }, { postId: string; body: string }> = gql`
  mutation AddComment($postId: ID!, $body: String!) {
    addComment(postId: $postId, body: $body) {
      ...CommentFields
    }
  }
  ${commentFields}
`;
