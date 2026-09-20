import type { ObjectId } from 'mongodb';
import type { RequestContext } from './context.js';
import { appError } from './errors.js';

type Resolver = (parent: never, args: never, context: RequestContext, info: never) => unknown;
export type ResolverMap = Record<string, Record<string, unknown>>;

const publicFields = new Set([
  'Query.health',
  'Mutation.register',
  'Mutation.login',
  'Mutation.refresh',
  'Mutation.logout',
]);

export function requireViewer(context: RequestContext): ObjectId {
  if (!context.viewerId) throw appError('ERR_UNAUTHORIZED', 'Sign in to continue.');
  return context.viewerId;
}

function protect(type: string, name: string, resolve: Resolver): Resolver {
  if (publicFields.has(`${type}.${name}`)) return resolve;
  return (parent, args, context, info) => {
    const viewerId = requireViewer(context);
    if (type === 'Mutation') context.limiters.write.consume(viewerId.toHexString());
    return resolve(parent, args, context, info);
  };
}

export function guardResolvers(modules: ResolverMap[]): ResolverMap[] {
  return modules.map((module) =>
    Object.fromEntries(
      Object.entries(module).map(([type, fields]) => {
        if (type !== 'Query' && type !== 'Mutation') return [type, fields];
        const guarded = Object.entries(fields).map(([name, resolve]) => [name, protect(type, name, resolve as Resolver)]);
        return [type, Object.fromEntries(guarded)];
      }),
    ),
  );
}
