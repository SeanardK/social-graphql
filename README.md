# Social feed with GraphQL

People post short updates, follow each other, like and comment. The timeline is assembled from who you follow, and one GraphQL query returns posts, authors, and counts together.

## Features

- Register and sign in with short lived access tokens and rotating refresh tokens
- Follow and unfollow, with suggestions for people not followed yet
- Post, delete your own posts, like, and comment
- Cursor pagination for the timeline, profiles, and comment threads
- Dark interface that works with a keyboard and on a 360 px screen

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React, TypeScript, Material UI, Apollo Client, Vite, Storybook |
| Backend | Node.js, Express, Apollo Server |
| Database | MongoDB |
| Auth | JWT access token, refresh token in an httpOnly cookie |
| Tests | Vitest, Supertest, React Testing Library |

## Architecture

```
be/src/features   auth, users, posts, social, feed, health
be/src/shared     config, db, graphql, auth, http, rateLimit
fe/src/features   auth, users, posts, social, feed
fe/src            components, lib, pages, styles, utils
```

The web container serves the built app and proxies `/graphql` to the API, so both share one origin and no CORS setup is needed. The access token stays in memory. Every root field needs a signed in viewer unless it is on a short public list. Nested lookups are batched with DataLoader.

## Run everything with Docker

```
cp .env.example .env
docker compose up -d --build
```

Replace `MONGO_PASSWORD` and `JWT_SECRET` in `.env` before using it for anything but a local try. Use letters and digits in the database password, since it goes into a connection URL.

Open http://localhost:4300. The first start adds demo data. Demo accounts, for local use only:

| Account | Password |
|---|---|
| `demo-ana@example.test` | value of `SEED_PASSWORD`, `demo-password` by default |
| `demo-budi@example.test` | same |
| `demo-citra@example.test` | same |

The web port is bound to `127.0.0.1`, and MongoDB is not published at all.

## Use your own MongoDB

`docker-compose.external.yml` runs only the web app and the API.

```
cp .env.external.example .env.external
docker compose -f docker-compose.external.yml --env-file .env.external up -d --build
```

`.env.external` is ignored by git.

1. Create a database and a user with read and write access to it, and put the connection string in `MONGO_URL`.
2. Generate a long random `JWT_SECRET`.
3. Back up the server, then start once with `RUN_MIGRATIONS=true`. This creates the indexes. Without them two accounts can register the same email, so do not skip it.
4. Leave `RUN_SEED=false`. Turning it on adds demo accounts with a password you set in `SEED_PASSWORD`, only when there are no users yet.

Both switches default to `false`, and an empty database stays empty until you turn them on.

Serve the app over HTTPS. The refresh cookie is `Secure`, so signing in does not persist over plain HTTP on a host other than `localhost`. If another reverse proxy sits in front of the web container, set `TRUST_PROXY=2` so rate limits see the real client address.

## Local development

Start MongoDB, then:

```
cd be
cp .env.example .env
npm install
npm run dev
```

Set `JWT_SECRET` in `be/.env`. Over plain HTTP on `localhost`, browsers accept the `Secure` cookie, but set `COOKIE_SECURE=false` if yours does not.

```
cd fe
npm install
npm run dev
```

The app runs on http://localhost:5173 and proxies to the API on port 4000.

## Tests

The API tests need a disposable MongoDB:

```
docker run -d --rm --name social-test-mongo -p 27018:27017 mongo:8
cd be && npm test
```

```
cd fe && npm test
cd fe && npm run build-storybook
```

`npm run typecheck` and `npm run lint` work in both folders. On Windows, run Vitest from a path with an uppercase drive letter.

## Known limitations

- Rate limits are kept in memory, so they apply per API instance.
- Likes are stored on the post document, which suits small audiences.
- There is no account settings page, password reset, media upload, search, or notification.
- The web app is one bundle of about 690 kB before compression.
- Everything sits behind sign in and is marked `noindex`.
