import { useMutation } from '@apollo/client/react';
import type { Reference } from '@apollo/client';
import { readError } from '@/lib/errors';
import { ComposerForm } from '../../Components/ComposerForm';
import { createPostDocument } from '../../services/documents';

interface CachedPage {
  items: Reference[];
}

export function Composer({ viewerId }: { viewerId: string }) {
  const [create, { loading, error }] = useMutation(createPostDocument, {
    update(cache, { data }) {
      if (!data) return;
      const prepend = <Page extends CachedPage>(page: Page, reference: Reference | undefined): Page =>
        reference ? { ...page, items: [reference, ...page.items] } : page;

      cache.modify<{ feed: CachedPage }>({
        fields: { feed: (page, { toReference }) => prepend(page as CachedPage, toReference({ __typename: 'Post', id: data.createPost.id })) },
      });
      cache.modify<{ posts: CachedPage }>({
        id: cache.identify({ __typename: 'User', id: viewerId }),
        fields: { posts: (page, { toReference }) => prepend(page as CachedPage, toReference({ __typename: 'Post', id: data.createPost.id })) },
      });
    },
  });
  const problem = error ? readError(error) : null;

  return (
    <ComposerForm
      pending={loading}
      error={problem ? (problem.fields.body ?? problem.message) : undefined}
      onSubmit={async (body) => {
        const result = await create({ variables: { body } }).catch(() => null);
        return Boolean(result?.data);
      }}
    />
  );
}
