import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { SetContextLink } from '@apollo/client/link/context';
import { ErrorLink } from '@apollo/client/link/error';
import { from, mergeMap, throwError } from 'rxjs';
import { pageField } from './page-field';
import { endSession, getAccessToken, refreshSession } from './session';

const credentialOperations = new Set(['Login', 'Register', 'Logout']);

const authorize = new SetContextLink((previous) => {
  const token = getAccessToken();
  return { headers: { ...previous.headers, ...(token ? { authorization: `Bearer ${token}` } : {}) } };
});

const renew = new ErrorLink(({ error, operation, forward }) => {
  if (!CombinedGraphQLErrors.is(error)) return;
  if (!error.errors.some((entry) => entry.extensions?.code === 'ERR_UNAUTHORIZED')) return;
  if (operation.getContext().renewed || credentialOperations.has(operation.operationName ?? '')) return;
  return from(refreshSession()).pipe(
    mergeMap((viewer) => {
      if (!viewer) {
        endSession();
        return throwError(() => error);
      }
      operation.setContext({ renewed: true });
      return forward(operation);
    }),
  );
});

export function createApolloClient() {
  return new ApolloClient({
    link: ApolloLink.from([renew, authorize, new HttpLink({ uri: '/graphql', credentials: 'same-origin' })]),
    cache: new InMemoryCache({
      typePolicies: {
        Query: { fields: { feed: pageField() } },
        User: { fields: { posts: pageField() } },
        Post: { fields: { comments: pageField() } },
      },
    }),
  });
}
