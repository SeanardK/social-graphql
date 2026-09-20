import { MongoClient, type Db } from 'mongodb';

export interface Database {
  client: MongoClient;
  db: Db;
}

export async function connectMongo(url: string, name: string): Promise<Database> {
  const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000, socketTimeoutMS: 10000 });
  await client.connect();
  return { client, db: client.db(name) };
}

export async function ping(db: Db): Promise<boolean> {
  try {
    await db.command({ ping: 1, maxTimeMS: 2000 });
    return true;
  } catch {
    return false;
  }
}
