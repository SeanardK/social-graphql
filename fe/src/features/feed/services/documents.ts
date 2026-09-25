import { gql, type TypedDocumentNode } from '@apollo/client';
import { postFields, type PostPage } from '@/features/posts';

export const feedDocument: TypedDocumentNode<{ feed: PostPage }, { cursor: string | null }> = gql`
  query Feed($cursor: String) {
    feed(cursor: $cursor) {
      items {
        ...PostFields
      }
      nextCursor
    }
  }
  ${postFields}
`;
