import 'server-only';

import { db } from '@/db';
import { permissions, rolePermissions, roles, userRoles, users } from '@/db/schema';
import { and, asc, count, eq, inArray, sql } from 'drizzle-orm';

import { writeAudit } from '@/common/audit/audit';
import type { AuthenticatedUser } from '@/common/auth/session';
import { assertCanActOnUser } from '@/common/guards/permissions';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '@/common/errors/api-error';
import { assertPermission, PERMISSIONS } from '@/common/guards/permissions';

export interface CreateRoleInput {
  code: string;
  name: string;
  description?: string | null;
  rank: number;
}

export interface UpdateRoleInput {
  name?: string;
  description?: string | null;
  rank?: number;
  isActive?: boolean;
}

export async function listRoles(auth: AuthenticatedUser) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);
  return db
    .select({
      id: roles.id,
      code: roles.code,
      name: roles.name,
      description: roles.description,
      rank: roles.rank,
      isSystem: roles.isSystem,
      isActive: roles.isActive,
      createdAt: roles.createdAt,
    })
    .from(roles)
    .orderBy(asc(roles.rank), asc(roles.name));
}

export async function listPermissions(auth: AuthenticatedUser) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);
  return db
    .select({
      id: permissions.id,
      code: permissions.code,
      name: permissions.name,
      module: permissions.module,
      description: permissions.description,
    })
    .from(permissions)
    .orderBy(asc(permissions.module), asc(permissions.code));
}

export async function getRole(auth: AuthenticatedUser, roleId: string) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);
  const [role] = await db.select().from(roles).where(eq(roles.id, roleId)).limit(1);
  if (!role) throw new NotFoundError('Role');

  const perms = await db
    .select({
      id: permissions.id,
      code: permissions.code,
      name: permissions.name,
      module: permissions.module,
    })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(rolePermissions.roleId, roleId));

  const [{ value: userCount }] = await db
    .select({ value: count() })
    .from(userRoles)
    .where(eq(userRoles.roleId, roleId));

  return { ...role, permissions: perms, userCount };
}

export async function createRole(auth: AuthenticatedUser, input: CreateRoleInput, ip: string | null) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);

  if (auth.highestRank < 100) {
    throw new ForbiddenError('Only a super administrator can create roles.');
  }
  if (input.rank >= 100) {
    throw new BadRequestError('New roles cannot carry a rank of 100 or above.');
  }

  const [existing] = await db.select().from(roles).where(eq(roles.code, input.code)).limit(1);
  if (existing) throw new ConflictError('A role with this code already exists.');

  const [role] = await db
    .insert(roles)
    .values({
      code: input.code.toUpperCase(),
      name: input.name,
      description: input.description ?? null,
      rank: input.rank,
      isSystem: false,
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'ROLE_CREATED',
    entityType: 'roles',
    entityId: role!.id,
    newValue: { code: role!.code, rank: role!.rank },
    ip,
  });

  return role!;
}

export async function updateRole(
  auth: AuthenticatedUser,
  roleId: string,
  input: UpdateRoleInput,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);

  const [role] = await db.select().from(roles).where(eq(roles.id, roleId)).limit(1);
  if (!role) throw new NotFoundError('Role');

  if (role.isSystem && input.rank !== undefined && input.rank !== role.rank) {
    throw new BadRequestError('System roles keep their fixed rank.');
  }
  if (input.rank !== undefined && input.rank >= 100) {
    throw new BadRequestError('Roles cannot carry a rank of 100 or above.');
  }

  const [updated] = await db
    .update(roles)
    .set({
      name: input.name ?? role.name,
      description: input.description === undefined ? role.description : input.description,
      rank: input.rank ?? role.rank,
      isActive: input.isActive ?? role.isActive,
      updatedAt: new Date(),
    })
    .where(eq(roles.id, roleId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'ROLE_UPDATED',
    entityType: 'roles',
    entityId: roleId,
    oldValue: { rank: role.rank, isActive: role.isActive },
    newValue: { rank: updated!.rank, isActive: updated!.isActive },
    ip,
  });

  return updated!;
}

export async function deleteRole(auth: AuthenticatedUser, roleId: string, ip: string | null) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);

  const [role] = await db.select().from(roles).where(eq(roles.id, roleId)).limit(1);
  if (!role) throw new NotFoundError('Role');
  if (role.isSystem) throw new BadRequestError('System roles cannot be deleted.');

  const [{ value: userCount }] = await db
    .select({ value: count() })
    .from(userRoles)
    .where(eq(userRoles.roleId, roleId));
  if (userCount > 0) {
    throw new ConflictError('Remove this role from all users before deleting it.');
  }

  await db.delete(roles).where(eq(roles.id, roleId));

  await writeAudit({
    actorId: auth.userId,
    action: 'ROLE_DELETED',
    entityType: 'roles',
    entityId: roleId,
    oldValue: { code: role.code },
    ip,
  });

  return { deleted: true };
}

export async function setRolePermissions(
  auth: AuthenticatedUser,
  roleId: string,
  permissionCodes: string[],
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);

  const [role] = await db.select().from(roles).where(eq(roles.id, roleId)).limit(1);
  if (!role) throw new NotFoundError('Role');

  const found = permissionCodes.length
    ? await db.select().from(permissions).where(inArray(permissions.code, permissionCodes))
    : [];
  if (found.length !== new Set(permissionCodes).size) {
    throw new BadRequestError('One or more permission codes are invalid.');
  }

  await db.transaction(async (tx) => {
    await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId));
    if (found.length) {
      await tx
        .insert(rolePermissions)
        .values(found.map((p) => ({ roleId, permissionId: p.id })));
    }
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'ROLE_PERMISSIONS_SET',
    entityType: 'roles',
    entityId: roleId,
    newValue: { permissions: permissionCodes.sort() },
    ip,
  });

  return { roleId, permissions: found.map((p) => ({ id: p.id, code: p.code, name: p.name })) };
}

export async function getUserRoles(auth: AuthenticatedUser, targetUserId: string) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);

  const [target] = await db.select().from(users).where(eq(users.id, targetUserId)).limit(1);
  if (!target) throw new NotFoundError('User');

  const rows = await db
    .select({
      roleId: roles.id,
      code: roles.code,
      name: roles.name,
      rank: roles.rank,
      isDefault: userRoles.isDefault,
      assignedAt: userRoles.assignedAt,
      expiresAt: userRoles.expiresAt,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, targetUserId))
    .orderBy(sql`${roles.rank} DESC`);

  return { userId: targetUserId, roles: rows };
}

export async function setUserRoles(
  auth: AuthenticatedUser,
  targetUserId: string,
  roleIds: string[],
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);
  await assertCanActOnUser(auth, targetUserId);

  if (roleIds.length === 0) {
    throw new BadRequestError('A user needs at least one role.');
  }

  const found = await db.select().from(roles).where(inArray(roles.id, roleIds));
  if (found.length !== new Set(roleIds).size) {
    throw new BadRequestError('One or more roles are invalid.');
  }

  const inactive = found.filter((r) => !r.isActive);
  if (inactive.length) {
    throw new BadRequestError('Inactive roles cannot be assigned.');
  }

  await db.transaction(async (tx) => {
    await tx.delete(userRoles).where(eq(userRoles.userId, targetUserId));
    await tx.insert(userRoles).values(
      roleIds.map((roleId, index) => ({
        userId: targetUserId,
        roleId,
        isDefault: index === 0,
        assignedBy: auth.userId,
      })),
    );
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'USER_ROLES_SET',
    entityType: 'users',
    entityId: targetUserId,
    newValue: { roleIds: roleIds.sort() },
    ip,
  });

  return getUserRoles(auth, targetUserId);
}

export async function removeUserRole(
  auth: AuthenticatedUser,
  targetUserId: string,
  roleId: string,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ROLES_MANAGE);
  await assertCanActOnUser(auth, targetUserId);

  const [{ value: remaining }] = await db
    .select({ value: count() })
    .from(userRoles)
    .where(eq(userRoles.userId, targetUserId));
  if (remaining <= 1) {
    throw new BadRequestError('A user needs at least one role.');
  }

  await db
    .delete(userRoles)
    .where(and(eq(userRoles.userId, targetUserId), eq(userRoles.roleId, roleId)));

  await writeAudit({
    actorId: auth.userId,
    action: 'USER_ROLE_REMOVED',
    entityType: 'users',
    entityId: targetUserId,
    newValue: { roleId },
    ip,
  });

  return { removed: true };
}
