import 'server-only';

import { db } from '@/db';
import {
  academicSessions,
  classSubjectTeachers,
  classTeacherAssignments,
  classes,
  classLevels,
  departments,
  enrollments,
  roles,
  staff,
  studentGuardians,
  students,
  userRoles,
  users,
} from '@/db/schema';
import { and, count, desc, eq, gte, ilike, inArray, isNull, or } from 'drizzle-orm';

import { writeAudit } from '@/common/audit/audit';
import {
  generateTemporaryPassword,
  hashPassword,
  tempPasswordExpiry,
} from '@/common/auth/tokens';
import { assertCanActOnUser, assertPermission, PERMISSIONS } from '@/common/guards/permissions';
import { BadRequestError, ConflictError, NotFoundError } from '@/common/errors/api-error';
import type { AuthenticatedUser } from '@/common/auth/session';
import type { PaginationInput } from '@/common/validation/pagination';
import { paginationOffset } from '@/common/validation/pagination';
import { nextCounterValue } from '@/common/utils/counters';
import type { staffDesignation, staffStatus, staffType } from '@/db/schema';

type StaffType = (typeof staffType.enumValues)[number];
type StaffDesignation = (typeof staffDesignation.enumValues)[number];
type StaffStatus = (typeof staffStatus.enumValues)[number];

export interface CreateStaffInput {
  type: StaffType;
  designation: StaffDesignation;
  jobTitle?: string | null;
  departmentId?: string | null;
  firstName: string;
  lastName: string;
  phone?: string | null;
  email?: string | null;
  dateJoined?: string | null;
  createLogin?: boolean;
  roleIds?: string[];
}

export interface UpdateStaffInput {
  type?: StaffType;
  designation?: StaffDesignation;
  jobTitle?: string | null;
  departmentId?: string | null;
  firstName?: string;
  lastName?: string;
  phone?: string | null;
  email?: string | null;
  photoKey?: string | null;
  dateJoined?: string | null;
}

export interface ListStaffQuery extends PaginationInput {
  status?: StaffStatus;
  type?: StaffType;
  designation?: StaffDesignation;
  departmentId?: string;
}

export async function listStaff(auth: AuthenticatedUser, query: ListStaffQuery) {
  assertPermission(auth, PERMISSIONS.STAFF_READ);

  const conditions = [];
  if (query.status) conditions.push(eq(staff.status, query.status));
  if (query.type) conditions.push(eq(staff.type, query.type));
  if (query.designation) conditions.push(eq(staff.designation, query.designation));
  if (query.departmentId) conditions.push(eq(staff.departmentId, query.departmentId));
  if (query.search) {
    conditions.push(
      or(
        ilike(staff.firstName, `%${query.search}%`),
        ilike(staff.lastName, `%${query.search}%`),
        ilike(staff.staffNo, `%${query.search}%`),
        ilike(staff.email, `%${query.search}%`),
      ),
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, totals] = await Promise.all([
    db
      .select({
        id: staff.id,
        staffNo: staff.staffNo,
        type: staff.type,
        designation: staff.designation,
        jobTitle: staff.jobTitle,
        firstName: staff.firstName,
        lastName: staff.lastName,
        phone: staff.phone,
        email: staff.email,
        status: staff.status,
        departmentId: staff.departmentId,
        departmentName: departments.name,
        userId: staff.userId,
        dateJoined: staff.dateJoined,
      })
      .from(staff)
      .leftJoin(departments, eq(staff.departmentId, departments.id))
      .where(where)
      .orderBy(desc(staff.createdAt))
      .limit(query.limit)
      .offset(paginationOffset(query)),
    db.select({ value: count() }).from(staff).where(where),
  ]);

  return { items: rows, total: totals[0]?.value ?? 0 };
}

export async function createStaff(
  auth: AuthenticatedUser,
  input: CreateStaffInput,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STAFF_MANAGE);

  if (input.designation === 'HEAD_OF_DEPARTMENT' && !input.departmentId) {
    throw new BadRequestError('A head of department must be assigned to a department.');
  }

  let staffNo: string | null = null;
  let createdUserId: string | null = null;
  let temporaryPassword: string | null = null;

  const created = await db.transaction(async (tx) => {
    const counterValue = await nextCounterValue('staff');
    staffNo = `STF-${String(counterValue).padStart(4, '0')}`;

    if (input.createLogin) {
      if (!input.email && !input.phone) {
        throw new BadRequestError(
          'An email or phone number is required to create a login account.',
        );
      }

      const roleIds = input.roleIds ?? [];
      if (roleIds.length === 0) {
        throw new BadRequestError(
          'Select at least one role for the new staff login account.',
        );
      }

      const roleRows = await tx.select().from(roles).where(inArray(roles.id, roleIds));
      if (roleRows.length !== roleIds.length) {
        throw new BadRequestError('One or more selected roles do not exist.');
      }
      if (roleRows.some((r) => r.rank >= auth.highestRank)) {
        throw new ConflictError('You cannot assign roles at or above your own rank.');
      }

      temporaryPassword = generateTemporaryPassword();
      const [user] = await tx
        .insert(users)
        .values({
          email: input.email?.toLowerCase() ?? null,
          phone: input.phone ?? null,
          passwordHash: await hashPassword(temporaryPassword),
          mustChangePassword: true,
          tempPasswordExpiresAt: tempPasswordExpiry(),
        })
        .returning();

      createdUserId = user!.id;

      await tx.insert(userRoles).values(
        roleRows.map((role, index) => ({
          userId: user!.id,
          roleId: role.id,
          isDefault: index === 0,
          assignedBy: auth.userId,
        })),
      );
    }

    const [row] = await tx
      .insert(staff)
      .values({
        userId: createdUserId,
        staffNo: staffNo!,
        type: input.type,
        designation: input.designation,
        jobTitle: input.jobTitle ?? null,
        departmentId: input.departmentId ?? null,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone ?? null,
        email: input.email?.toLowerCase() ?? null,
        dateJoined: input.dateJoined ?? null,
      })
      .returning();

    return row!;
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'STAFF_CREATED',
    entityType: 'staff',
    entityId: created.id,
    newValue: {
      staffNo: created.staffNo,
      designation: created.designation,
      loginCreated: createdUserId !== null,
    },
    ip,
  });

  return { ...created, temporaryPassword };
}

export async function getStaffById(auth: AuthenticatedUser, staffId: string) {
  assertPermission(auth, PERMISSIONS.STAFF_READ);

  const [row] = await db
    .select({
      id: staff.id,
      staffNo: staff.staffNo,
      type: staff.type,
      designation: staff.designation,
      jobTitle: staff.jobTitle,
      firstName: staff.firstName,
      lastName: staff.lastName,
      phone: staff.phone,
      email: staff.email,
      photoKey: staff.photoKey,
      status: staff.status,
      dateJoined: staff.dateJoined,
      departmentId: staff.departmentId,
      departmentName: departments.name,
      userId: staff.userId,
      createdAt: staff.createdAt,
    })
    .from(staff)
    .leftJoin(departments, eq(staff.departmentId, departments.id))
    .where(eq(staff.id, staffId))
    .limit(1);

  if (!row) throw new NotFoundError('Staff member');

  return row;
}

export async function updateStaff(
  auth: AuthenticatedUser,
  staffId: string,
  input: UpdateStaffInput,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STAFF_MANAGE);

  const [existing] = await db.select().from(staff).where(eq(staff.id, staffId)).limit(1);
  if (!existing) throw new NotFoundError('Staff member');

  const nextDesignation = input.designation ?? existing.designation;
  const nextDepartment = input.departmentId === undefined ? existing.departmentId : input.departmentId;

  if (nextDesignation === 'HEAD_OF_DEPARTMENT' && !nextDepartment) {
    throw new BadRequestError('A head of department must be assigned to a department.');
  }

  const [updated] = await db
    .update(staff)
    .set({
      type: input.type ?? existing.type,
      designation: input.designation ?? existing.designation,
      jobTitle: input.jobTitle === undefined ? existing.jobTitle : input.jobTitle,
      departmentId: nextDepartment,
      firstName: input.firstName ?? existing.firstName,
      lastName: input.lastName ?? existing.lastName,
      phone: input.phone === undefined ? existing.phone : input.phone,
      email: input.email === undefined ? existing.email : input.email?.toLowerCase() ?? null,
      photoKey: input.photoKey === undefined ? existing.photoKey : input.photoKey,
      dateJoined: input.dateJoined === undefined ? existing.dateJoined : input.dateJoined,
      updatedAt: new Date(),
    })
    .where(eq(staff.id, staffId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'STAFF_UPDATED',
    entityType: 'staff',
    entityId: staffId,
    oldValue: { designation: existing.designation, departmentId: existing.departmentId },
    newValue: { designation: updated!.designation, departmentId: updated!.departmentId },
    ip,
  });

  return updated!;
}

export async function setStaffStatus(
  auth: AuthenticatedUser,
  staffId: string,
  status: StaffStatus,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STAFF_MANAGE);

  const [existing] = await db.select().from(staff).where(eq(staff.id, staffId)).limit(1);
  if (!existing) throw new NotFoundError('Staff member');

  if (existing.designation === 'PRINCIPAL' && status === 'RESIGNED') {
    const activePrincipal = await db
      .select({ id: staff.id })
      .from(staff)
      .where(and(eq(staff.designation, 'PRINCIPAL'), eq(staff.status, 'ACTIVE')));

    if (activePrincipal.length <= 1) {
      throw new ConflictError('The school must have one active principal.');
    }
  }

  const [updated] = await db
    .update(staff)
    .set({ status, updatedAt: new Date() })
    .where(eq(staff.id, staffId))
    .returning({ id: staff.id, status: staff.status });

  if (status === 'RESIGNED') {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);

    await db
      .update(classSubjectTeachers)
      .set({ endDate: today, updatedAt: now })
      .where(and(eq(classSubjectTeachers.staffId, staffId), isNull(classSubjectTeachers.endDate)));

    await db
      .update(classTeacherAssignments)
      .set({ endDate: today, updatedAt: now })
      .where(
        and(eq(classTeacherAssignments.staffId, staffId), isNull(classTeacherAssignments.endDate)),
      );
  }

  await writeAudit({
    actorId: auth.userId,
    action: 'STAFF_STATUS_CHANGED',
    entityType: 'staff',
    entityId: staffId,
    oldValue: { status: existing.status },
    newValue: { status },
    ip,
  });

  return updated!;
}

export async function getStaffProfile(auth: AuthenticatedUser, staffId: string) {
  const profile = await getStaffById(auth, staffId);

  const [assignments, classAssignments] = await Promise.all([
    db
      .select({
        id: classSubjectTeachers.id,
        classId: classSubjectTeachers.classId,
        subjectId: classSubjectTeachers.subjectId,
        startDate: classSubjectTeachers.startDate,
        endDate: classSubjectTeachers.endDate,
        className: classLevels.name,
        arm: classes.arm,
        sessionId: classes.sessionId,
      })
      .from(classSubjectTeachers)
      .innerJoin(classes, eq(classSubjectTeachers.classId, classes.id))
      .innerJoin(classLevels, eq(classes.levelId, classLevels.id))
      .where(eq(classSubjectTeachers.staffId, staffId))
      .orderBy(desc(classSubjectTeachers.startDate))
      .limit(100),
    db
      .select({
        id: classTeacherAssignments.id,
        classId: classTeacherAssignments.classId,
        sessionId: classTeacherAssignments.sessionId,
        isPrimary: classTeacherAssignments.isPrimary,
        startDate: classTeacherAssignments.startDate,
        endDate: classTeacherAssignments.endDate,
        className: classLevels.name,
        arm: classes.arm,
      })
      .from(classTeacherAssignments)
      .innerJoin(classes, eq(classTeacherAssignments.classId, classes.id))
      .innerJoin(classLevels, eq(classes.levelId, classLevels.id))
      .where(eq(classTeacherAssignments.staffId, staffId))
      .orderBy(desc(classTeacherAssignments.startDate))
      .limit(100),
  ]);

  return { ...profile, subjectAssignments: assignments, classAssignments };
}

export async function getStaffAssignments(auth: AuthenticatedUser, staffId: string) {
  assertPermission(auth, PERMISSIONS.STAFF_READ);

  const [exists] = await db.select({ id: staff.id }).from(staff).where(eq(staff.id, staffId)).limit(1);
  if (!exists) throw new NotFoundError('Staff member');

  const [subjects, classesLed] = await Promise.all([
    db
      .select({
        id: classSubjectTeachers.id,
        classId: classSubjectTeachers.classId,
        subjectId: classSubjectTeachers.subjectId,
        startDate: classSubjectTeachers.startDate,
        endDate: classSubjectTeachers.endDate,
      })
      .from(classSubjectTeachers)
      .where(eq(classSubjectTeachers.staffId, staffId))
      .orderBy(desc(classSubjectTeachers.startDate)),
    db
      .select({
        id: classTeacherAssignments.id,
        classId: classTeacherAssignments.classId,
        sessionId: classTeacherAssignments.sessionId,
        isPrimary: classTeacherAssignments.isPrimary,
        startDate: classTeacherAssignments.startDate,
        endDate: classTeacherAssignments.endDate,
      })
      .from(classTeacherAssignments)
      .where(eq(classTeacherAssignments.staffId, staffId))
      .orderBy(desc(classTeacherAssignments.startDate)),
  ]);

  return { subjectAssignments: subjects, classAssignments: classesLed };
}

/** Classes the staff member is actively responsible for (form teacher or subject teacher). */
export async function getActiveClassIdsForStaff(staffId: string): Promise<string[]> {
  const today = new Date().toISOString().slice(0, 10);

  const [subjectClasses, formClasses] = await Promise.all([
    db
      .select({ classId: classSubjectTeachers.classId })
      .from(classSubjectTeachers)
      .where(
        and(
          eq(classSubjectTeachers.staffId, staffId),
          isNull(classSubjectTeachers.endDate),
          gte(classSubjectTeachers.startDate, '1900-01-01'),
        ),
      ),
    db
      .select({ classId: classTeacherAssignments.classId })
      .from(classTeacherAssignments)
      .where(
        and(
          eq(classTeacherAssignments.staffId, staffId),
          isNull(classTeacherAssignments.endDate),
        ),
      ),
  ]);

  return Array.from(
    new Set([...subjectClasses.map((r) => r.classId), ...formClasses.map((r) => r.classId)]),
  );
}
