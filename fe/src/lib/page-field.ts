import type { FieldPolicy, Reference } from '@apollo/client';

interface Page {
  items: Reference[];
  nextCursor: string | null;
}

export function pageField(): FieldPolicy<Page> {
  return {
    keyArgs: false,
    merge(existing, incoming, { args, readField }) {
      if (!args?.cursor || !existing) return incoming;
      const seen = new Set(existing.items.map((item) => readField('id', item)));
      const added = incoming.items.filter((item) => !seen.has(readField('id', item)));
      return { ...incoming, items: [...existing.items, ...added] };
    },
  };
}
