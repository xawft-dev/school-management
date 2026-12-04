import 'server-only';

import { db } from '@/db';
import {
  parents,
  roles,
  staff,
  students,
  userRoles,
  users,
} from '@/db/schema';
import { and, count, desc, eq, ilike, inArray, isNotNull, or, sql } from 'drizzle-orm';

import { writeAudit } from '@/common/audit/audit';
import {
  generateTemporaryPassword,
  hashPassword,
  tempPasswordExpiry,
} from '@/common/auth/tokens';
import { assertCanActOnUser, assertPermission, PERMISSIONS } from '@/common/guards/permissions';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '@/common/errors/api-error';
import type { AuthenticatedUser } from '@/common/auth/session';
import type { PaginationInput } from '@/common/validation/pagination';
import { paginationOffset } from '@/common/validation/pagination';

export interface ListUsersQuery extends PaginationInput {
  status?: 'ACTIVE' | 'DISABLED';
  roleCode?: string;
}

export async function listUsers(auth: AuthenticatedUser, query: ListUsersQuery) {
  assertPermission(auth, PERMISSIONS.USERS_READ);

  const conditions = [];
  if (query.status) conditions.push(eq(users.status, query.status));
  if (query.search) {
    conditions.push(
      or(
        ilike(users.email, `%${query.search}%`),
        ilike(users.regNo, `%${query.search}%`),
        ilike(users.phone, `%${query.search}%`),
      ),
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, totals] = await Promise.all([
    db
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
      .where(where)
      .orderBy(desc(users.createdAt))
      .limit(query.limit)
      .offset(paginationOffset(query)),
    db.select({ value: count() }).from(users).where(where),
  ]);

  const userIds = rows.map((r) => r.id);
  const roleRows = userIds.length
    ? await db
        .select({
          userId: userRoles.userId,
          code: roles.code,
          name: roles.name,
          rank: roles.rank,
        })
        .from(userRoles)
        .innerJoin(roles, eq(userRoles.roleId, roles.id))
        .where(inArray(userRoles.userId, userIds))
    : [];

  const rolesByUser = new Map<string, Array<{ code: string; name: string; rank: number }>>();
  for (const row of roleRows) {
    const list = rolesByUser.get(row.userId) ?? [];
    list.push({ code: row.code, name: row.name, rank: row.rank });
    rolesByUser.set(row.userId, list);
  }

  return {
    items: rows.map((r) => ({ ...r, roles: rolesByUser.get(r.id) ?? [] })),
    total: totals[0]?.value ?? 0,
  };
}

export async function getUserById(auth: AuthenticatedUser, userId: string) {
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
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) throw new NotFoundError('User');

  const roleRows = await db
    .select({
      id: roles.id,
      code: roles.code,
      name: roles.name,
      rank: roles.rank,
      isDefault: userRoles.isDefault,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, userId));

  const isSelf = auth.userId === userId;
  if (!isSelf) {
    assertPermission(auth, PERMISSIONS.USERS_READ);
  }

  return { ...user, roles: roleRows };
}

export async function updateUser(
  auth: AuthenticatedUser,
  userId: string,
  input: { email?: string | null; phone?: string | null },
  ip: string | null,
) {
  const isSelf = auth.userId === userId;

  if (!isSelf) {
    assertPermission(auth, PERMISSIONS.USERS_MANAGE);
    await assertCanActOnUser(auth, userId);
  }

  const [existing] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!existing) throw new NotFoundError('User');

  const [updated] = await db
    .update(users)
    .set({
      email: input.email === undefined ? existing.email : input.email?.toLowerCase() ?? null,
      phone: input.phone === undefined ? existing.phone : input.phone ?? null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning({
      id: users.id,
      email: users.email,
      phone: users.phone,
    });

  await writeAudit({
    actorId: auth.userId,
    action: 'USER_UPDATED',
    entityType: 'users',
    entityId: userId,
    oldValue: { email: existing.email, phone: existing.phone },
    newValue: { email: updated!.email, phone: updated!.phone },
    ip,
  });

  return updated!;
}

export async function setUserStatus(
  auth: AuthenticatedUser,
  userId: string,
  status: 'ACTIVE' | 'DISABLED',
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.USERS_MANAGE);

  if (userId === auth.userId) {
    throw new BadRequestError('You cannot change your own account status.');
  }

  await assertCanActOnUser(auth, userId);

  const [existing] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!existing) throw new NotFoundError('User');

  const [updated] = await db
    .update(users)
    .set({ status, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning({ id: users.id, status: users.status });

  if (status === 'DISABLED') {
    await db
      .update(userRoles)
      .set({ isDefault: false })
      .where(and(eq(userRoles.userId, userId), eq(userRoles.isDefault, true)));
  }

  await writeAudit({
    actorId: auth.userId,
    action: status === 'ACTIVE' ? 'USER_ENABLED' : 'USER_DISABLED',
    entityType: 'users',
    entityId: userId,
    oldValue: { status: existing.status },
    newValue: { status },
    ip,
  });

  return updated!;
}

/** Provision a login account with a temporary password. Returns it once. */
export async function provisionUserAccount(
  auth: AuthenticatedUser,
  input: {
    email?: string | null;
    phone?: string | null;
    regNo?: string | null;
    roleIds: string[];
    temporaryPassword?: string;
  },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.USERS_MANAGE);

  if (!input.email && !input.phone && !input.regNo) {
    throw new BadRequestError(
      'Provide at least one login identifier (email, phone or registration number).',
    );
  }

  if (input.roleIds.length === 0) {
    throw new BadRequestError('Assign at least one role to the new account.');
  }

  const roleRows = await db
    .select()
    .from(roles)
    .where(inArray(roles.id, input.roleIds));

  if (roleRows.length !== input.roleIds.length) {
    throw new BadRequestError('One or more roles do not exist.');
  }

  const roleRanks = roleRows.map((r) => r.rank);
  const assigningAdminRank = auth.highestRank;
  if (roleRanks.some((rank) => rank >= assigningAdminRank)) {
    throw new ForbiddenError(
      'You cannot assign roles at or above your own rank.',
    );
  }

  const temporaryPassword = input.temporaryPassword ?? generateTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);

  const created = await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        email: input.email?.toLowerCase() ?? null,
        phone: input.phone ?? null,
        regNo: input.regNo?.toUpperCase() ?? null,
        passwordHash,
        mustChangePassword: true,
        tempPasswordExpiresAt: tempPasswordExpiry(),
      })
      .returning();

    await tx.insert(userRoles).values(
      roleRows.map((role, index) => ({
        userId: user!.id,
        roleId: role.id,
        isDefault: index === 0,
        assignedBy: auth.userId,
      })),
    );

    return user!;
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'USER_ACCOUNT_CREATED',
    entityType: 'users',
    entityId: created.id,
    newValue: { roles: roleRows.map((r) => r.code) },
    ip,
  });

  return {
    id: created.id,
    email: created.email,
    regNo: created.regNo,
    temporaryPassword,
  };
}
