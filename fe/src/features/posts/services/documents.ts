import { gql, type TypedDocumentNode } from '@apollo/client';
import type { Post } from '../types';

export const postFields = gql`
  fragment PostFields on Post {
    id
    body
    createdAt
    likeCount
    likedByMe
    commentCount
    author {
      id
      displayName
    }
  }
`;

export const createPostDocument: TypedDocumentNode<{ createPost: Post }, { body: string }> = gql`
  mutation CreatePost($body: String!) {
    createPost(body: $body) {
      ...PostFields
    }
  }
  ${postFields}
`;

export const deletePostDocument: TypedDocumentNode<{ deletePost: string }, { id: string }> = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id)
  }
`;
