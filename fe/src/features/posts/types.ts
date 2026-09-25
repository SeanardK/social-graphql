export interface Post {
  __typename?: 'Post';
  id: string;
  body: string;
  createdAt: string;
  author: { __typename?: 'User'; id: string; displayName: string };
}

export interface PostPage {
  __typename?: 'PostPage';
  items: Post[];
  nextCursor: string | null;
}
