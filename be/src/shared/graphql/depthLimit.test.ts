import { buildSchema, parse, specifiedRules, validate } from 'graphql';
import { describe, expect, it } from 'vitest';
import { depthLimit } from './depthLimit.js';

const schema = buildSchema('type Node { child: Node, name: String } type Query { root: Node }');
const check = (source: string) => validate(schema, parse(source), [...specifiedRules, depthLimit(3)]);

describe('depthLimit', () => {
  it('accepts a query at the limit', () => {
    expect(check('{ root { child { name } } }')).toEqual([]);
  });

  it.each([
    ['a nested field', '{ root { child { child { name } } } }'],
    ['a named fragment', '{ root { ...deep } } fragment deep on Node { child { child { name } } }'],
    ['an inline fragment', '{ root { ... on Node { child { child { name } } } } }'],
  ])('rejects depth hidden in %s', (_label, source) => {
    expect(check(source)[0]?.message).toBe('Query is deeper than 3 levels.');
  });

  it('survives a fragment cycle', () => {
    const errors = check('{ root { ...loop } } fragment loop on Node { child { ...loop } }');
    expect(errors.length).toBeGreaterThan(0);
  });
});
