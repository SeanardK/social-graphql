import { ObjectId, type Collection, type Document, type Filter, type WithId } from 'mongodb';
import { appError } from './errors.js';
import { isId } from './id.js';

export interface Dated {
  _id: ObjectId;
  createdAt: Date;
}

export interface Page<Item> {
  items: Item[];
  nextCursor: string | null;
}

export interface PageArgs {
  cursor?: string | null;
  limit?: number | null;
}

export const encodeCursor = ({ _id, createdAt }: Dated) =>
  Buffer.from(`${createdAt.getTime()}:${_id.toHexString()}`).toString('base64url');

export function decodeCursor(cursor: string): Dated {
  const [time = '', id = ''] = Buffer.from(cursor, 'base64url').toString().split(':');
  if (!/^\d{1,15}$/.test(time) || !isId(id)) throw appError('ERR_BAD_REQUEST', 'That cursor is not valid.');
  return { createdAt: new Date(Number(time)), _id: new ObjectId(id) };
}

export async function paginate<Item extends Dated & Document>(
  collection: Collection<Item>,
  filter: Filter<Item>,
  options: { cursor?: string | null; limit: number; order: 'newest' | 'oldest' },
): Promise<Page<WithId<Item>>> {
  const direction = options.order === 'newest' ? -1 : 1;
  const beyond = direction === -1 ? '$lt' : '$gt';
  const conditions: Document[] = [filter as Document];
  if (options.cursor) {
    const { createdAt, _id } = decodeCursor(options.cursor);
    conditions.push({ $or: [{ createdAt: { [beyond]: createdAt } }, { createdAt, _id: { [beyond]: _id } }] });
  }
  const found = await collection
    .find({ $and: conditions } as Filter<Item>)
    .sort({ createdAt: direction, _id: direction })
    .limit(options.limit + 1)
    .toArray();
  const items = found.slice(0, options.limit);
  const last = items.at(-1);
  return { items, nextCursor: found.length > options.limit && last ? encodeCursor(last as unknown as Dated) : null };
}
