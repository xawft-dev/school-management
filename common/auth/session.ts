import 'server-only';

import { cookies } from 'next/headers';

import { db } from '@/db';
import {
  authSessions,
  loginAttempts,
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from '@/db/schema';
import { and, eq, inArray, isNull } from 'drizzle-orm';

import { ForbiddenError, UnauthorizedError } from '../errors/api-error';
import {
  generateRefreshToken,
  hashRefreshToken,
  issueAccessToken,
  newSessionFamilyId,
  SESSION_TTL,
  verifyAccessToken,
} from './tokens';

export const ACCESS_COOKIE = 'sms_access';
export const REFRESH_COOKIE = 'sms_refresh';

export interface AuthenticatedUser {
  userId: string;
  sessionId: string;
  familyId: string;
  email: string | null;
  regNo: string | null;
  mustChangePassword: boolean;
  roles: Array<{ id: string; code: string; name: string; rank: number; isDefault: boolean }>;
  permissions: string[];
  highestRank: number;
}

function isProduction() {
  return process.env.NODE_ENV === 'production';
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const jar = cookies();

  jar.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL.access,
  });

  jar.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL.refresh,
  });
}

export async function clearAuthCookies() {
  const jar = cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

export async function readRefreshCookie(): Promise<string | null> {
  const jar = cookies();
  return jar.get(REFRESH_COOKIE)?.value ?? null;
}

export async function readAccessCookie(): Promise<string | null> {
  const jar = cookies();
  return jar.get(ACCESS_COOKIE)?.value ?? null;
}

/** Load roles + effective permissions for a user in one round of queries. */
export async function loadUserRolesAndPermissions(userId: string) {
  const rows = await db
    .select({
      id: roles.id,
      code: roles.code,
      name: roles.name,
      rank: roles.rank,
      isDefault: userRoles.isDefault,
      isActiveRole: roles.isActive,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(and(eq(userRoles.userId, userId), eq(roles.isActive, true)));

  const active = rows.filter((r) => r.isActiveRole);

  const perms: Array<{ code: string }> = active.length
    ? await db
        .selectDistinct({ code: permissions.code })
        .from(rolePermissions)
        .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(inArray(rolePermissions.roleId, active.map((r) => r.id)))
    : [];

  const roleList = active
    .map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      rank: r.rank,
      isDefault: r.isDefault,
    }))
    .sort((a, b) => b.rank - a.rank);

  return {
    roles: roleList,
    permissions: perms.map((r) => r.code),
    highestRank: roleList[0]?.rank ?? 0,
  };
}

/** Create a new login session (refresh rotation family) and return tokens. */
export async function createLoginSession(input: {
  userId: string;
  userAgent: string | null;
  ip: string | null;
  defaultRoleId: string | null;
}) {
  const familyId = newSessionFamilyId();
  const refresh = generateRefreshToken();

  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL.refresh * 1000);
  const absoluteExpiresAt = new Date(
    now.getTime() + SESSION_TTL.absolute * 1000,
  );

  const [session] = await db
    .insert(authSessions)
    .values({
      userId: input.userId,
      familyId,
      refreshTokenHash: refresh.tokenHash,
      userAgent: input.userAgent,
      ip: input.ip,
      expiresAt,
      absoluteExpiresAt,
    })
    .returning();

  const access = issueAccessToken({
    userId: input.userId,
    sessionId: session!.id,
    familyId,
    roleId: input.defaultRoleId,
  });

  await setAuthCookies(access.token, refresh.token);

  return {
    sessionId: session!.id,
    accessToken: access.token,
    accessTokenExpiresIn: access.expiresIn,
    refreshToken: refresh.token,
  };
}

export async function logLoginAttempt(input: {
  identifier: string;
  ip: string | null;
  success: boolean;
}) {
  await db.insert(loginAttempts).values({
    identifier: input.identifier.toLowerCase().trim(),
    ip: input.ip,
    success: input.success,
  });
}

/**
 * Resolve the authenticated user from the request's access token cookie.
 * Throws UnauthorizedError when absent/expired; ForbiddenError when disabled.
 */
export async function requireAuth(): Promise<AuthenticatedUser> {
  const token = await readAccessCookie();
  if (!token) {
    throw new UnauthorizedError();
  }

  const payload = verifyAccessToken(token);
  if (!payload) {
    throw new UnauthorizedError('Session expired. Please sign in again.');
  }

  const [user] = await db
    .select({
      id: users.id,
      status: users.status,
      email: users.email,
      regNo: users.regNo,
      mustChangePassword: users.mustChangePassword,
    })
    .from(users)
    .where(eq(users.id, payload.sub))
    .limit(1);

  if (!user) {
    throw new UnauthorizedError('Account no longer exists.');
  }

  if (user.status !== 'ACTIVE') {
    throw new ForbiddenError('This account has been disabled.');
  }

  const [session] = await db
    .select({ id: authSessions.id, familyId: authSessions.familyId, revokedAt: authSessions.revokedAt })
    .from(authSessions)
    .where(and(eq(authSessions.id, payload.sid), isNull(authSessions.revokedAt)))
    .limit(1);

  if (!session) {
    throw new UnauthorizedError('Session is no longer valid.');
  }

  const { roles: roleList, permissions, highestRank } =
    await loadUserRolesAndPermissions(user.id);

  return {
    userId: user.id,
    sessionId: session.id,
    familyId: session.familyId,
    email: user.email,
    regNo: user.regNo,
    mustChangePassword: user.mustChangePassword,
    roles: roleList,
    permissions,
    highestRank,
  };
}

/** Like requireAuth but returns null instead of throwing. */
export async function getOptionalAuth(): Promise<AuthenticatedUser | null> {
  try {
    return await requireAuth();
  } catch {
    return null;
  }
}
