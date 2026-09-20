import { ObjectId } from 'mongodb';
import { describe, expect, it, vi } from 'vitest';
import type { RequestContext } from './context.js';
import { guardResolvers } from './guard.js';

type Call = (parent: unknown, args: unknown, context: RequestContext) => unknown;

function setup(viewerId: ObjectId | null) {
  const handler = vi.fn(() => 'done');
  const consume = vi.fn();
  const [module] = guardResolvers([{ Query: { secret: handler, health: handler }, Mutation: { write: handler } }]);
  const context = { viewerId, limiters: { write: { consume }, auth: { consume } } } as unknown as RequestContext;
  const call = (type: string, name: string) => (module![type]![name] as Call)(undefined, undefined, context);
  return { handler, consume, call };
}

describe('guardResolvers', () => {
  it.each([
    ['Query', 'secret'],
    ['Mutation', 'write'],
  ])('never runs %s.%s without a viewer', (type, name) => {
    const { handler, call } = setup(null);
    expect(() => call(type, name)).toThrow('Sign in to continue.');
    expect(handler).not.toHaveBeenCalled();
  });

  it('leaves public fields open', () => {
    expect(setup(null).call('Query', 'health')).toBe('done');
  });

  it('counts mutations against the viewer but not queries', () => {
    const viewerId = new ObjectId();
    const { consume, call } = setup(viewerId);
    call('Query', 'secret');
    expect(consume).not.toHaveBeenCalled();
    call('Mutation', 'write');
    expect(consume).toHaveBeenCalledWith(viewerId.toHexString());
  });
});
