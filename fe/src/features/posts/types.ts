export interface Post {
  __typename?: 'Post';
  id: string;
  body: string;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  author: { __typename?: 'User'; id: string; displayName: string };
}

export interface PostPage {
  __typename?: 'PostPage';
  items: Post[];
  nextCursor: string | null;
}
