import { ObjectId } from 'mongodb';
import { appError } from './errors.js';

export const isId = (value: string) => /^[a-f0-9]{24}$/i.test(value);

export function parseId(value: string, missing: string): ObjectId {
  if (!isId(value)) throw appError('ERR_NOT_FOUND', missing);
  return new ObjectId(value);
}
