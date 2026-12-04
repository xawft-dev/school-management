import 'server-only';

import { db } from '@/db';
import {
  academicSessions,
  classLevels,
  classes,
  enrollments,
  parents,
  studentGuardians,
  students,
  users,
} from '@/db/schema';
import { and, asc, count, desc, eq, ilike, or } from 'drizzle-orm';

import { writeAudit } from '@/common/audit/audit';
import {
  generateTemporaryPassword,
  hashPassword,
  tempPasswordExpiry,
} from '@/common/auth/tokens';
import type { AuthenticatedUser } from '@/common/auth/session';
import { ConflictError, ForbiddenError, NotFoundError } from '@/common/errors/api-error';
import { assertPermission, PERMISSIONS } from '@/common/guards/permissions';
import { paginationOffset, type PaginationInput } from '@/common/validation/pagination';

type Gender = (typeof students.gender.enumValues)[number];

export interface CreateParentInput {
  firstName: string;
  lastName: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  createLogin?: boolean;
}

export interface UpdateParentInput {
  firstName?: string;
  lastName?: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  emailInvalid?: boolean;
}

export interface ListParentsQuery extends PaginationInput {}

export async function listParents(auth: AuthenticatedUser, query: ListParentsQuery) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);

  const conditions = [];
  if (query.search) {
    conditions.push(
      or(
        ilike(parents.firstName, `%${query.search}%`),
        ilike(parents.lastName, `%${query.search}%`),
        ilike(parents.phone, `%${query.search}%`),
        ilike(parents.email, `%${query.search}%`),
      ),
    );
  }
  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select({
      id: parents.id,
      userId: parents.userId,
      firstName: parents.firstName,
      lastName: parents.lastName,
      phone: parents.phone,
      email: parents.email,
      emailInvalid: parents.emailInvalid,
      createdAt: parents.createdAt,
    })
    .from(parents)
    .where(where)
    .orderBy(desc(parents.createdAt))
    .limit(query.limit)
    .offset(paginationOffset(query));

  const [{ value: total }] = await db.select({ value: count() }).from(parents).where(where);
  return { items: rows, total };
}

export async function createParent(
  auth: AuthenticatedUser,
  input: CreateParentInput,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_MANAGE);

  let temporaryPassword: string | null = null;

  const created = await db.transaction(async (tx) => {
    let userId: string | null = null;
    if (input.createLogin && input.email) {
      temporaryPassword = generateTemporaryPassword();
      const [user] = await tx
        .insert(users)
        .values({
          email: input.email.toLowerCase(),
          phone: input.phone ?? null,
          passwordHash: await hashPassword(temporaryPassword),
          mustChangePassword: true,
          tempPasswordExpiresAt: tempPasswordExpiry(),
        })
        .returning();
      userId = user!.id;
    }

    const [parent] = await tx
      .insert(parents)
      .values({
        userId,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone ?? null,
        email: input.email ? input.email.toLowerCase() : null,
        address: input.address ?? null,
      })
      .returning();
    return parent!;
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'PARENT_CREATED',
    entityType: 'parents',
    entityId: created.id,
    newValue: { name: `${created.firstName} ${created.lastName}` },
    ip,
  });

  return { ...created, temporaryPassword };
}

export async function getParentOrThrow(parentId: string) {
  const [parent] = await db.select().from(parents).where(eq(parents.id, parentId)).limit(1);
  if (!parent) throw new NotFoundError('Parent');
  return parent;
}

/** A parent may only read their own record; staff need the students.read permission. */
export async function getParent(auth: AuthenticatedUser, parentId: string) {
  const parent = await getParentOrThrow(parentId);
  const authParentId = await getParentIdForAuthUser(auth.userId);
  if (authParentId && authParentId === parentId) return parent;
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  return parent;
}

export async function updateParent(
  auth: AuthenticatedUser,
  parentId: string,
  input: UpdateParentInput,
  ip: string | null,
) {
  const existing = await getParentOrThrow(parentId);
  const authParentId = await getParentIdForAuthUser(auth.userId);
  const isSelf = authParentId === parentId;
  if (!isSelf) assertPermission(auth, PERMISSIONS.STUDENTS_MANAGE);

  const [updated] = await db
    .update(parents)
    .set({
      firstName: input.firstName ?? existing.firstName,
      lastName: input.lastName ?? existing.lastName,
      phone: input.phone === undefined ? existing.phone : input.phone,
      email: input.email === undefined ? existing.email : (input.email ? input.email.toLowerCase() : null),
      address: input.address === undefined ? existing.address : input.address,
      emailInvalid: input.emailInvalid === undefined ? existing.emailInvalid : input.emailInvalid,
      updatedAt: new Date(),
    })
    .where(eq(parents.id, parentId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'PARENT_UPDATED',
    entityType: 'parents',
    entityId: parentId,
    oldValue: { email: existing.email, phone: existing.phone },
    newValue: { email: updated!.email, phone: updated!.phone },
    ip,
  });

  return updated!;
}

export async function listParentChildren(auth: AuthenticatedUser, parentId: string) {
  const authParentId = await getParentIdForAuthUser(auth.userId);
  const isSelf = authParentId === parentId;
  if (!isSelf) assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getParentOrThrow(parentId);

  return db
    .select({
      studentId: students.id,
      regNo: students.regNo,
      firstName: students.firstName,
      lastName: students.lastName,
      gender: students.gender,
      status: students.status,
      photoKey: students.photoKey,
      relationship: studentGuardians.relationship,
      isPrimary: studentGuardians.isPrimary,
      canReceiveResults: studentGuardians.canReceiveResults,
      classLevelName: classLevels.name,
      classArm: classes.arm,
      sessionName: academicSessions.name,
      enrollmentStatus: enrollments.status,
    })
    .from(studentGuardians)
    .innerJoin(students, eq(studentGuardians.studentId, students.id))
    .leftJoin(
      enrollments,
      and(
        eq(enrollments.studentId, students.id),
        eq(enrollments.status, 'ACTIVE'),
      ),
    )
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .leftJoin(classLevels, eq(classes.levelId, classLevels.id))
    .leftJoin(academicSessions, eq(enrollments.sessionId, academicSessions.id))
    .where(eq(studentGuardians.parentId, parentId))
    .orderBy(asc(students.lastName));
}

export async function listStudentGuardians(auth: AuthenticatedUser, studentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);

  return db
    .select({
      parentId: parents.id,
      firstName: parents.firstName,
      lastName: parents.lastName,
      phone: parents.phone,
      email: parents.email,
      relationship: studentGuardians.relationship,
      isPrimary: studentGuardians.isPrimary,
      isEmergencyContact: studentGuardians.isEmergencyContact,
      canReceiveResults: studentGuardians.canReceiveResults,
      canReceiveNotifications: studentGuardians.canReceiveNotifications,
      canPickupStudent: studentGuardians.canPickupStudent,
    })
    .from(studentGuardians)
    .innerJoin(parents, eq(studentGuardians.parentId, parents.id))
    .where(eq(studentGuardians.studentId, studentId))
    .orderBy(desc(studentGuardians.isPrimary), asc(parents.lastName));
}

export interface UpsertGuardianInput {
  parentId?: string;
  newParent?: {
    firstName: string;
    lastName: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    createLogin?: boolean;
  };
  relationship?: string | null;
  isPrimary?: boolean;
  isEmergencyContact?: boolean;
  canReceiveResults?: boolean;
  canReceiveNotifications?: boolean;
  canPickupStudent?: boolean;
}

export async function addGuardianToStudent(
  auth: AuthenticatedUser,
  studentId: string,
  input: UpsertGuardianInput,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_MANAGE);

  const [student] = await db.select().from(students).where(eq(students.id, studentId)).limit(1);
  if (!student) throw new NotFoundError('Student');

  let parentId = input.parentId ?? null;

  if (!parentId && input.newParent) {
    let tempPassword: string | null = null;
    const np = input.newParent;
    const created = await db.transaction(async (tx) => {
      let userId: string | null = null;
      if (np.createLogin && np.email) {
        tempPassword = generateTemporaryPassword();
        const [user] = await tx
          .insert(users)
          .values({
            email: np.email.toLowerCase(),
            phone: np.phone ?? null,
            passwordHash: await hashPassword(tempPassword),
            mustChangePassword: true,
            tempPasswordExpiresAt: tempPasswordExpiry(),
          })
          .returning();
        userId = user!.id;
      }
      const [p] = await tx
        .insert(parents)
        .values({
          userId,
          firstName: np.firstName,
          lastName: np.lastName,
          phone: np.phone ?? null,
          email: np.email ? np.email.toLowerCase() : null,
          address: np.address ?? null,
        })
        .returning();
      return p!;
    });
    parentId = created.id;
    if (tempPassword) {
      await writeAudit({
        actorId: auth.userId,
        action: 'PARENT_LOGIN_CREATED',
        entityType: 'parents',
        entityId: parentId,
        ip,
      });
    }
  }

  if (!parentId) throw new ConflictError('Either parentId or newParent is required.');

  const [existing] = await db
    .select()
    .from(studentGuardians)
    .where(and(eq(studentGuardians.studentId, studentId), eq(studentGuardians.parentId, parentId)))
    .limit(1);
  if (existing) throw new ConflictError('This parent is already a guardian of the student.');

  if (input.isPrimary) {
    await db
      .update(studentGuardians)
      .set({ isPrimary: false })
      .where(eq(studentGuardians.studentId, studentId));
  }

  const [link] = await db
    .insert(studentGuardians)
    .values({
      studentId,
      parentId,
      relationship: input.relationship ?? null,
      isPrimary: input.isPrimary ?? false,
      isEmergencyContact: input.isEmergencyContact ?? false,
      canReceiveResults: input.canReceiveResults ?? true,
      canReceiveNotifications: input.canReceiveNotifications ?? true,
      canPickupStudent: input.canPickupStudent ?? false,
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'GUARDIAN_ADDED',
    entityType: 'student_guardians',
    entityId: `${studentId}:${parentId}`,
    newValue: { isPrimary: input.isPrimary ?? false },
    ip,
  });

  return { link: link!, parentId, temporaryPassword: null };
}

export async function updateGuardianLink(
  auth: AuthenticatedUser,
  studentId: string,
  guardianParentId: string,
  input: Partial<UpsertGuardianInput>,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_MANAGE);

  const [existing] = await db
    .select()
    .from(studentGuardians)
    .where(and(eq(studentGuardians.studentId, studentId), eq(studentGuardians.parentId, guardianParentId)))
    .limit(1);
  if (!existing) throw new NotFoundError('Guardian link');

  if (input.isPrimary) {
    await db
      .update(studentGuardians)
      .set({ isPrimary: false })
      .where(and(eq(studentGuardians.studentId, studentId)));
  }

  const [updated] = await db
    .update(studentGuardians)
    .set({
      relationship: input.relationship === undefined ? existing.relationship : input.relationship,
      isPrimary: input.isPrimary ?? existing.isPrimary,
      isEmergencyContact:
        input.isEmergencyContact === undefined ? existing.isEmergencyContact : input.isEmergencyContact,
      canReceiveResults:
        input.canReceiveResults === undefined ? existing.canReceiveResults : input.canReceiveResults,
      canReceiveNotifications:
        input.canReceiveNotifications === undefined
          ? existing.canReceiveNotifications
          : input.canReceiveNotifications,
      canPickupStudent:
        input.canPickupStudent === undefined ? existing.canPickupStudent : input.canPickupStudent,
    })
    .where(and(eq(studentGuardians.studentId, studentId), eq(studentGuardians.parentId, guardianParentId)))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'GUARDIAN_UPDATED',
    entityType: 'student_guardians',
    entityId: `${studentId}:${guardianParentId}`,
    oldValue: { isPrimary: existing.isPrimary },
    newValue: { isPrimary: updated!.isPrimary },
    ip,
  });

  return updated!;
}

export async function removeGuardianLink(
  auth: AuthenticatedUser,
  studentId: string,
  guardianParentId: string,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_MANAGE);

  const [existing] = await db
    .select()
    .from(studentGuardians)
    .where(and(eq(studentGuardians.studentId, studentId), eq(studentGuardians.parentId, guardianParentId)))
    .limit(1);
  if (!existing) throw new NotFoundError('Guardian link');

  const [{ value: guardianCount }] = await db
    .select({ value: count() })
    .from(studentGuardians)
    .where(eq(studentGuardians.studentId, studentId));

  if (guardianCount <= 1) {
    throw new ConflictError('A student must keep at least one guardian.');
  }

  await db
    .delete(studentGuardians)
    .where(and(eq(studentGuardians.studentId, studentId), eq(studentGuardians.parentId, guardianParentId)));

  await writeAudit({
    actorId: auth.userId,
    action: 'GUARDIAN_REMOVED',
    entityType: 'student_guardians',
    entityId: `${studentId}:${guardianParentId}`,
    ip,
  });

  return { removed: true };
}

export async function assertParentOfStudent(auth: AuthenticatedUser, studentId: string) {
  const authParentId = await getParentIdForAuthUser(auth.userId);
  if (!authParentId) throw new ForbiddenError('Not a parent account.');
  const [link] = await db
    .select()
    .from(studentGuardians)
    .where(and(eq(studentGuardians.studentId, studentId), eq(studentGuardians.parentId, authParentId)))
    .limit(1);
  if (!link) throw new ForbiddenError('This student is not linked to your account.');
  return link;
}

export async function getParentIdForAuthUser(userId: string): Promise<string | null> {
  const [row] = await db.select({ id: parents.id }).from(parents).where(eq(parents.userId, userId)).limit(1);
  return row?.id ?? null;
}
