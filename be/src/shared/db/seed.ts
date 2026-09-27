import type { Db } from 'mongodb';
import { registerUser } from '../../features/auth/service.js';
import { createPost } from '../../features/posts/service.js';
import { addComment } from '../../features/social/comments.js';
import { setLike } from '../../features/social/likes.js';
import { usersCollection } from '../../features/users/model.js';
import { setFollowing } from '../../features/users/service.js';

export async function seedDemoData(db: Db, password: string): Promise<boolean> {
  if (await usersCollection(db).findOne({})) return false;

  const account = (name: string) =>
    registerUser(db, { email: `demo-${name.toLowerCase()}@example.test`, password, displayName: `Demo ${name}` });
  const ana = await account('Ana');
  const budi = await account('Budi');
  const citra = await account('Citra');

  await setFollowing(db, ana._id, budi._id.toHexString(), true);
  await setFollowing(db, budi._id, ana._id.toHexString(), true);

  const write = (authorId: typeof ana._id, body: string) => createPost(db, authorId, { body });
  const tap = await write(budi._id, 'Demo post: finally fixed the leaking tap. It only took three trips to the shop.');
  await write(ana._id, 'Demo post: reading on the train again instead of scrolling. Day four.');
  await write(citra._id, 'Demo post: does anyone have a soup recipe that survives a week in the freezer?');

  await setLike(db, ana._id, tap._id.toHexString(), true);
  await addComment(db, ana._id, tap._id.toHexString(), { body: 'Demo comment: three is a good result.' });
  return true;
}
