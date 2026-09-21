import { parseCookie } from 'cookie';
import type { CookieOptions } from 'express';
import type { RequestContext } from '../../shared/graphql/context.js';
import { refreshLifetimeMs } from './refreshTokens.js';

const name = 'refresh_token';

const options = (secure: boolean): CookieOptions => ({
  httpOnly: true,
  secure,
  sameSite: 'strict',
  path: '/graphql',
});

export function readRefreshCookie(context: RequestContext): string | undefined {
  return parseCookie(context.request.headers.cookie ?? '')[name];
}

export function writeRefreshCookie(context: RequestContext, token: string) {
  context.response.cookie(name, token, { ...options(context.env.COOKIE_SECURE), maxAge: refreshLifetimeMs });
}

export function clearRefreshCookie(context: RequestContext) {
  context.response.clearCookie(name, options(context.env.COOKIE_SECURE));
}
