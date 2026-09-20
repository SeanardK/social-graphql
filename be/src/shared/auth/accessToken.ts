import { jwtVerify, SignJWT } from 'jose';
import { ObjectId } from 'mongodb';

export const tokenIssuer = 'social-api';
export const tokenAudience = 'social-web';

const encode = (secret: string) => new TextEncoder().encode(secret);

export function signAccessToken(userId: ObjectId, secret: string): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId.toHexString())
    .setIssuer(tokenIssuer)
    .setAudience(tokenAudience)
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(encode(secret));
}

export async function readViewerId(header: string | undefined, secret: string): Promise<ObjectId | null> {
  if (!header?.startsWith('Bearer ')) return null;
  try {
    const { payload } = await jwtVerify(header.slice(7), encode(secret), {
      algorithms: ['HS256'],
      issuer: tokenIssuer,
      audience: tokenAudience,
      requiredClaims: ['sub', 'exp'],
    });
    return ObjectId.isValid(payload.sub ?? '') ? new ObjectId(payload.sub) : null;
  } catch {
    return null;
  }
}
