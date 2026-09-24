import { gql, type TypedDocumentNode } from '@apollo/client';
import type { SessionPayload } from '@/lib/session';

const payload = 'accessToken account { email user { id displayName } }';

export const loginDocument: TypedDocumentNode<
  { login: SessionPayload },
  { input: { email: string; password: string } }
> = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) { ${payload} }
  }
`;

export const registerDocument: TypedDocumentNode<
  { register: SessionPayload },
  { input: { email: string; password: string; displayName: string } }
> = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) { ${payload} }
  }
`;

export const logoutDocument: TypedDocumentNode<{ logout: boolean }> = gql`
  mutation Logout {
    logout
  }
`;
