import 'server-only';

import bcrypt from 'bcryptjs';
import { createHmac, randomBytes, randomUUID, createHash } from 'node:crypto';

/**
 * Session token design:
 * - Access token: HMAC-signed (userId, sessionId, roleId) JWT-like token, short-lived (15 min).
 * - Refresh token: opaque random value; only its SHA-256 hash is stored in auth_sessions.
 * - All tokens from one login share a familyId so reuse of an old refresh token
 *   revokes the whole chain (stolen-token detection).
 */

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
const ABSOLUTE_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

function getAuthSecret(): string {
  const secret =
    process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || '';
  if (!secret) {
    throw new Error(
      'AUTH_SECRET is not configured. Set it in the environment before using auth.',
    );
  }
  return secret;
}

export interface AccessTokenPayload {
  sub: string;
  sid: string;
  fid: string;
  roleId: string | null;
  exp: number;
}

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function sign(data: string): string {
  return base64url(createHmac('sha256', getAuthSecret()).update(data).digest());
}

function timingSafeEq(a: Buffer, b: Buffer): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length && i < b.length; i++) {
    diff |= a[i]! ^ b[i]!;
  }
  return diff === 0;
}

export function issueAccessToken(input: {
  userId: string;
  sessionId: string;
  familyId: string;
  roleId: string | null;
}): { token: string; expiresIn: number } {
  const payload: Omit<AccessTokenPayload, 'exp'> = {
    sub: input.userId,
    sid: input.sessionId,
    fid: input.familyId,
    roleId: input.roleId,
  };

  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64url(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + ACCESS_TOKEN_TTL_SECONDS,
    }),
  );

  return {
    token: `${header}.${body}.${sign(`${header}.${body}`)}`,
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
  };
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const expected = sign(`${header}.${body}`);

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEq(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(body.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString(),
    ) as AccessTokenPayload;

    if (!payload.sub || !payload.sid || payload.exp * 1000 < Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function generateRefreshToken(): { token: string; tokenHash: string } {
  const token = randomBytes(48).toString('base64url');
  return { token, tokenHash: hashRefreshToken(token) };
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function newSessionFamilyId(): string {
  return randomUUID();
}

export const SESSION_TTL = {
  refresh: REFRESH_TOKEN_TTL_SECONDS,
  absolute: ABSOLUTE_SESSION_TTL_SECONDS,
  access: ACCESS_TOKEN_TTL_SECONDS,
};

/** Temporary passwords (provisioned accounts) expire; users must change them. */
export function tempPasswordExpiry(): Date {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

export function generateTemporaryPassword(): string {
  return randomBytes(9).toString('base64url');
}
