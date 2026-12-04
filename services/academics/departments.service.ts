import 'server-only';

import { asc, eq } from 'drizzle-orm';

import type { AuthenticatedUser } from '@/common/auth/session';
import { assertPermission, PERMISSIONS } from '@/common/guards/permissions';
import { writeAudit } from '@/common/audit/audit';
import { NotFoundError } from '@/common/errors/api-error';
import { db } from '@/db';
import { departments } from '@/db/schema';

export async function listDepartments(auth: AuthenticatedUser, includeInactive = false) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const rows = await db.select().from(departments).orderBy(asc(departments.name));
  return includeInactive ? rows : rows.filter((d) => d.isActive);
}

export async function getDepartmentOrThrow(departmentId: string) {
  const [department] = await db
    .select()
    .from(departments)
    .where(eq(departments.id, departmentId))
    .limit(1);
  if (!department) throw new NotFoundError('Department');
  return department;
}

export async function createDepartment(
  auth: AuthenticatedUser,
  input: { name: string; code?: string | null; description?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);

  const [created] = await db
    .insert(departments)
    .values({
      name: input.name,
      code: input.code ?? null,
      description: input.description ?? null,
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'DEPARTMENT_CREATED',
    entityType: 'departments',
    entityId: created!.id,
    newValue: { name: created!.name },
    ip,
  });

  return created!;
}

export async function updateDepartment(
  auth: AuthenticatedUser,
  departmentId: string,
  input: { name?: string; code?: string | null; description?: string | null; isActive?: boolean },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getDepartmentOrThrow(departmentId);

  const [updated] = await db
    .update(departments)
    .set({
      name: input.name ?? existing.name,
      code: input.code === undefined ? existing.code : input.code,
      description: input.description === undefined ? existing.description : input.description,
      isActive: input.isActive ?? existing.isActive,
      updatedAt: new Date(),
    })
    .where(eq(departments.id, departmentId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'DEPARTMENT_UPDATED',
    entityType: 'departments',
    entityId: departmentId,
    oldValue: { name: existing.name, isActive: existing.isActive },
    newValue: { name: updated!.name, isActive: updated!.isActive },
    ip,
  });

  return updated!;
}
