import 'server-only';

import { db } from '@/db';
import {
  authSessions,
  loginAttempts,
  passwordRequests,
  roles,
  userRoles,
  users,
} from '@/db/schema';
import { and, desc, eq, gt, isNull, or, sql } from 'drizzle-orm';

import { writeAudit } from '@/common/audit/audit';
import {
  clearAuthCookies,
  createLoginSession,
  loadUserRolesAndPermissions,
  readRefreshCookie,
  setAuthCookies,
} from '@/common/auth/session';
import {
  generateTemporaryPassword,
  generateRefreshToken,
  hashPassword,
  hashRefreshToken,
  issueAccessToken,
  SESSION_TTL,
  tempPasswordExpiry,
  verifyPassword,
} from '@/common/auth/tokens';
import { BadRequestError, ForbiddenError, NotFoundError, UnauthorizedError } from '@/common/errors/api-error';
import { nextCounterValue } from '@/common/utils/counters';
import type { LoginDto, ChangePasswordDto, HandlePasswordRequestDto } from '@/dtos/auth/auth.dto';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

async function findUserByIdentifier(identifier: string) {
  const value = identifier.trim();
  const email = value.toLowerCase();

  const [row] = await db
    .select()
    .from(users)
    .where(
      or(
        eq(users.email, email),
        eq(users.regNo, value.toUpperCase()),
        sql`replace(${users.phone}, ' ', '') = ${value.replace(/\s/g, '')}`,
      ),
    )
    .limit(1);

  return row ?? null;
}

export async function login(input: LoginDto, meta: { ip: string | null; userAgent: string | null }) {
  const user = await findUserByIdentifier(input.identifier);

  const failLogin = async (reason: string) => {
    await db.insert(loginAttempts).values({
      identifier: input.identifier.toLowerCase().trim(),
      ip: meta.ip,
      success: false,
    });
    throw new UnauthorizedError('Invalid credentials. Please try again.');
  };

  if (!user) return failLogin('unknown-user');

  if (user.status !== 'ACTIVE') {
    await db.insert(loginAttempts).values({
      identifier: input.identifier.toLowerCase().trim(),
      ip: meta.ip,
      success: false,
    });
    throw new ForbiddenError(
      'This account has been disabled. Please contact the school administrator.',
    );
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new ForbiddenError(
      'Too many failed attempts. Try again in a few minutes.',
    );
  }

  const passwordOk = await verifyPassword(input.password, user.passwordHash);

  if (!passwordOk) {
    const attempts = user.failedAttempts + 1;
    await db
      .update(users)
      .set({
        failedAttempts: attempts,
        lockedUntil:
          attempts >= MAX_FAILED_ATTEMPTS
            ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
            : user.lockedUntil,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    return failLogin('bad-password');
  }

  const { roles: roleList } = await loadUserRolesAndPermissions(user.id);
  const defaultRole = roleList.find((r) => r.isDefault) ?? roleList[0] ?? null;

  await db
    .update(users)
    .set({
      failedAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  await db.insert(loginAttempts).values({
    identifier: input.identifier.toLowerCase().trim(),
    ip: meta.ip,
    success: true,
  });

  const session = await createLoginSession({
    userId: user.id,
    userAgent: meta.userAgent,
    ip: meta.ip,
    defaultRoleId: defaultRole?.id ?? null,
  });

  await writeAudit({
    actorId: user.id,
    action: 'AUTH_LOGIN',
    entityType: 'users',
    entityId: user.id,
    ip: meta.ip,
  });

  const tempPasswordExpired =
    user.mustChangePassword &&
    user.tempPasswordExpiresAt !== null &&
    user.tempPasswordExpiresAt < new Date();

  return {
    accessToken: session.accessToken,
    accessTokenExpiresIn: session.accessTokenExpiresIn,
    user: {
      id: user.id,
      email: user.email,
      regNo: user.regNo,
      mustChangePassword: tempPasswordExpired ? false : user.mustChangePassword,
      roles: roleList,
      permissions: (await loadUserRolesAndPermissions(user.id)).permissions,
      activeRole: defaultRole,
    },
  };
}

export async function refreshSession(meta: { ip: string | null; userAgent: string | null }) {
  const raw = await import('@/common/auth/session').then((m) => m.readRefreshCookie());
  if (!raw) throw new UnauthorizedError('No active session. Please sign in.');

  const tokenHash = hashRefreshToken(raw);

  const result = await db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(authSessions)
      .where(eq(authSessions.refreshTokenHash, tokenHash))
      .limit(1)
      .for('update');

    if (!session) {
      throw new UnauthorizedError('Session is no longer valid.');
    }

    // Reuse of an already-rotated refresh token revokes the whole family.
    if (session.rotatedAt !== null || session.revokedAt !== null) {
      await tx
        .update(authSessions)
        .set({ revokedAt: new Date(), revokedReason: 'TOKEN_REUSE' })
        .where(
          and(
            eq(authSessions.familyId, session.familyId),
            isNull(authSessions.revokedAt),
          ),
        );
      throw new UnauthorizedError('Session revoked for security. Please sign in again.');
    }

    const now = new Date();
    if (session.expiresAt < now || session.absoluteExpiresAt < now) {
      throw new UnauthorizedError('Session expired. Please sign in again.');
    }

    const refresh = generateRefreshToken();
    const expiresAt = new Date(
      Math.min(
        now.getTime() + SESSION_TTL.refresh * 1000,
        session.absoluteExpiresAt.getTime(),
      ),
    );

    const [newSession] = await tx
      .insert(authSessions)
      .values({
        userId: session.userId,
        familyId: session.familyId,
        refreshTokenHash: refresh.tokenHash,
        userAgent: meta.userAgent,
        ip: meta.ip,
        expiresAt,
        absoluteExpiresAt: session.absoluteExpiresAt,
      })
      .returning();

    await tx
      .update(authSessions)
      .set({ rotatedAt: now, replacedById: newSession!.id, lastUsedAt: now })
      .where(eq(authSessions.id, session.id));

    return { old: session, next: newSession!, refreshToken: refresh.token };
  });

  const { roles: roleList } = await loadUserRolesAndPermissions(result.old.userId);
  const defaultRole = roleList.find((r) => r.isDefault) ?? roleList[0] ?? null;

  const access = issueAccessToken({
    userId: result.old.userId,
    sessionId: result.next.id,
    familyId: result.old.familyId,
    roleId: defaultRole?.id ?? null,
  });

  await setAuthCookies(access.token, result.refreshToken);

  return {
    accessToken: access.token,
    accessTokenExpiresIn: access.expiresIn,
  };
}

export async function logout(sessionId: string, userId: string, ip: string | null) {
  await db
    .update(authSessions)
    .set({ revokedAt: new Date(), revokedReason: 'LOGOUT' })
    .where(eq(authSessions.id, sessionId));

  await clearAuthCookies();

  await writeAudit({
    actorId: userId,
    action: 'AUTH_LOGOUT',
    entityType: 'auth_sessions',
    entityId: sessionId,
    ip,
  });
}

export async function me(userId: string) {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      phone: users.phone,
      regNo: users.regNo,
      status: users.status,
      mustChangePassword: users.mustChangePassword,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) throw new NotFoundError('User');

  const { roles: roleList, permissions, highestRank } =
    await loadUserRolesAndPermissions(userId);

  return { user, roles: roleList, permissions, highestRank };
}

export async function listSessions(userId: string) {
  const sessions = await db
    .select({
      id: authSessions.id,
      userAgent: authSessions.userAgent,
      ip: authSessions.ip,
      createdAt: authSessions.createdAt,
      lastUsedAt: authSessions.lastUsedAt,
      expiresAt: authSessions.expiresAt,
      revokedAt: authSessions.revokedAt,
      revokedReason: authSessions.revokedReason,
    })
    .from(authSessions)
    .where(and(eq(authSessions.userId, userId), isNull(authSessions.rotatedAt)))
    .orderBy(desc(authSessions.createdAt))
    .limit(50);

  return sessions;
}

export async function revokeSession(userId: string, sessionId: string) {
  const [session] = await db
    .select()
    .from(authSessions)
    .where(and(eq(authSessions.id, sessionId), eq(authSessions.userId, userId)))
    .limit(1);

  if (!session) throw new NotFoundError('Session');

  await db
    .update(authSessions)
    .set({ revokedAt: new Date(), revokedReason: 'USER_REVOKED' })
    .where(eq(authSessions.id, sessionId));

  await writeAudit({
    actorId: userId,
    action: 'AUTH_SESSION_REVOKED',
    entityType: 'auth_sessions',
    entityId: sessionId,
  });
}

export async function changePassword(userId: string, input: ChangePasswordDto, ip: string | null) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) throw new NotFoundError('User');

  const ok = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!ok) {
    throw new BadRequestError('Your current password is incorrect.');
  }

  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(input.newPassword),
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
      passwordChangedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));

  // Revoke every other session after a password change.
  await db
    .update(authSessions)
    .set({ revokedAt: new Date(), revokedReason: 'PASSWORD_CHANGED' })
    .where(
      and(
        eq(authSessions.userId, userId),
        isNull(authSessions.revokedAt),
      ),
    );

  await writeAudit({
    actorId: userId,
    action: 'PASSWORD_CHANGED',
    entityType: 'users',
    entityId: userId,
    ip,
  });
}

export async function submitPasswordRequest(
  input: { identifier: string; childRegNo?: string },
  ip: string | null,
) {
  const user = await findUserByIdentifier(input.identifier);

  const childUser = input.childRegNo
    ? await findUserByIdentifier(input.childRegNo)
    : null;

  await db.insert(passwordRequests).values({
    parentUserId: user?.id ?? null,
    submittedIdentifier: input.identifier.trim(),
    childRegNo: input.childRegNo?.trim().toUpperCase() ?? null,
    ip,
  });

  // Always the same response regardless of whether the account exists.
  return {
    message:
      'If the details match an account, your request has been submitted to the school administrator for review.',
  };
}

export async function listPasswordRequests(handlerId: string) {
  const rows = await db
    .select({
      id: passwordRequests.id,
      submittedIdentifier: passwordRequests.submittedIdentifier,
      childRegNo: passwordRequests.childRegNo,
      status: passwordRequests.status,
      requestedAt: passwordRequests.requestedAt,
      handledAt: passwordRequests.handledAt,
      note: passwordRequests.note,
      parentUserId: passwordRequests.parentUserId,
    })
    .from(passwordRequests)
    .orderBy(desc(passwordRequests.requestedAt))
    .limit(200);

  return rows;
}

export async function handlePasswordRequest(
  handlerId: string,
  requestId: string,
  input: HandlePasswordRequestDto,
  ip: string | null,
) {
  const [request] = await db
    .select()
    .from(passwordRequests)
    .where(eq(passwordRequests.id, requestId))
    .limit(1);

  if (!request) throw new NotFoundError('Password request');
  if (request.status !== 'PENDING') {
    throw new BadRequestError('This request has already been handled.');
  }

  if (input.action === 'reject') {
    await db
      .update(passwordRequests)
      .set({
        status: 'REJECTED',
        handledBy: handlerId,
        handledAt: new Date(),
        note: input.note ?? null,
      })
      .where(eq(passwordRequests.id, requestId));

    await writeAudit({
      actorId: handlerId,
      action: 'PASSWORD_REQUEST_REJECTED',
      entityType: 'password_requests',
      entityId: requestId,
      ip,
    });

    return { status: 'REJECTED' as const };
  }

  if (!request.parentUserId) {
    throw new BadRequestError(
      'This request was not matched to an account and cannot be approved.',
    );
  }

  const temporaryPassword = input.temporaryPassword ?? generateTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        passwordHash,
        mustChangePassword: true,
        tempPasswordExpiresAt: tempPasswordExpiry(),
        failedAttempts: 0,
        lockedUntil: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, request.parentUserId!));

    await tx
      .update(authSessions)
      .set({ revokedAt: new Date(), revokedReason: 'PASSWORD_RESET' })
      .where(
        and(eq(authSessions.userId, request.parentUserId!), isNull(authSessions.revokedAt)),
      );

    await tx
      .update(passwordRequests)
      .set({
        status: 'DONE',
        handledBy: handlerId,
        handledAt: new Date(),
        note: input.note ?? null,
      })
      .where(eq(passwordRequests.id, requestId));
  });

  await writeAudit({
    actorId: handlerId,
    action: 'PASSWORD_REQUEST_APPROVED',
    entityType: 'password_requests',
    entityId: requestId,
    newValue: { targetUser: request.parentUserId },
    ip,
  });

  // The temporary password is returned once, directly to the authorized admin
  // handing it over; it is never emailed or stored in plain text.
  return { status: 'DONE' as const, temporaryPassword };
}

export async function switchActiveRole(userId: string, roleId: string) {
  const [membership] = await db
    .select({ id: userRoles.userId })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(
      and(
        eq(userRoles.userId, userId),
        eq(userRoles.roleId, roleId),
        eq(roles.isActive, true),
      ),
    )
    .limit(1);

  if (!membership) throw new ForbiddenError('You do not hold this role.');

  await db
    .update(userRoles)
    .set({ isDefault: false })
    .where(and(eq(userRoles.userId, userId), eq(userRoles.isDefault, true)));

  await db
    .update(userRoles)
    .set({ isDefault: true })
    .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, roleId)));

  const { roles: roleList } = await loadUserRolesAndPermissions(userId);

  return {
    activeRole: roleList.find((r) => r.id === roleId) ?? null,
    roles: roleList,
  };
}

export { nextCounterValue };
