import 'server-only';

import { and, asc, eq, sql } from 'drizzle-orm';

import type { AuthenticatedUser } from '@/common/auth/session';
import { writeAudit } from '@/common/audit/audit';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '@/common/errors/api-error';
import { assertPermission, PERMISSIONS } from '@/common/guards/permissions';
import { db } from '@/db';
import {
  classLevels,
  classSubjectTeachers,
  classes,
  departments,
  levelSubjects,
  resultSheets,
  staff,
  subjects,
} from '@/db/schema';

export async function listSubjects(
  auth: AuthenticatedUser,
  query: { departmentId?: string; includeInactive?: boolean },
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const conditions = [];
  if (query.departmentId) conditions.push(eq(subjects.departmentId, query.departmentId));
  if (!query.includeInactive) conditions.push(eq(subjects.isActive, true));

  return db
    .select({
      id: subjects.id,
      name: subjects.name,
      code: subjects.code,
      departmentId: subjects.departmentId,
      departmentName: departments.name,
      isActive: subjects.isActive,
    })
    .from(subjects)
    .leftJoin(departments, eq(subjects.departmentId, departments.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(subjects.name));
}

export async function getSubjectOrThrow(subjectId: string) {
  const [subject] = await db
    .select()
    .from(subjects)
    .where(eq(subjects.id, subjectId))
    .limit(1);
  if (!subject) throw new NotFoundError('Subject');
  return subject;
}

export async function getSubject(auth: AuthenticatedUser, subjectId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const subject = await getSubjectOrThrow(subjectId);
  return {
    ...subject,
    departmentName: subject.departmentId
      ? (
          await db
            .select({ name: departments.name })
            .from(departments)
            .where(eq(departments.id, subject.departmentId))
            .limit(1)
        )[0]?.name ?? null
      : null,
  };
}

export async function createSubject(
  auth: AuthenticatedUser,
  input: { name: string; code?: string | null; departmentId?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);

  if (input.departmentId) {
    const [dept] = await db
      .select({ id: departments.id })
      .from(departments)
      .where(eq(departments.id, input.departmentId))
      .limit(1);
    if (!dept) throw new NotFoundError('Department');
  }

  const [created] = await db
    .insert(subjects)
    .values({
      name: input.name,
      code: input.code ?? null,
      departmentId: input.departmentId ?? null,
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'SUBJECT_CREATED',
    entityType: 'subjects',
    entityId: created!.id,
    newValue: { name: created!.name, code: created!.code },
    ip,
  });

  return created!;
}

export async function updateSubject(
  auth: AuthenticatedUser,
  subjectId: string,
  input: { name?: string; code?: string | null; departmentId?: string | null; isActive?: boolean },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getSubjectOrThrow(subjectId);

  const [updated] = await db
    .update(subjects)
    .set({
      name: input.name ?? existing.name,
      code: input.code === undefined ? existing.code : input.code,
      departmentId:
        input.departmentId === undefined ? existing.departmentId : input.departmentId,
      isActive: input.isActive ?? existing.isActive,
    })
    .where(eq(subjects.id, subjectId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'SUBJECT_UPDATED',
    entityType: 'subjects',
    entityId: subjectId,
    oldValue: { name: existing.name, isActive: existing.isActive },
    newValue: { name: updated!.name, isActive: updated!.isActive },
    ip,
  });

  return updated!;
}

/**
 * Soft-deactivate. Subjects referenced by results/registrations are never
 * hard-deleted; the catalogue entry just stops being selectable.
 */
export async function deactivateSubject(
  auth: AuthenticatedUser,
  subjectId: string,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getSubjectOrThrow(subjectId);

  const [updated] = await db
    .update(subjects)
    .set({ isActive: false })
    .where(eq(subjects.id, subjectId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'SUBJECT_DEACTIVATED',
    entityType: 'subjects',
    entityId: subjectId,
    oldValue: { isActive: existing.isActive },
    newValue: { isActive: false },
    ip,
  });

  return updated!;
}

/* ------------------------------------------------------------------ */
/* Subject-teacher assignments (classSubjectTeachers)                  */
/* ------------------------------------------------------------------ */

export async function listClassSubjectTeachers(
  auth: AuthenticatedUser,
  classId: string,
  query: { includePast?: boolean },
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const conditions = [eq(classSubjectTeachers.classId, classId)];
  if (!query.includePast) conditions.push(sql`${classSubjectTeachers.endDate} IS NULL`);

  return db
    .select({
      id: classSubjectTeachers.id,
      classId: classSubjectTeachers.classId,
      subjectId: classSubjectTeachers.subjectId,
      subjectName: subjects.name,
      staffId: classSubjectTeachers.staffId,
      staffName: sql<string>`${staff.firstName} || ' ' || ${staff.lastName}`,
      startDate: classSubjectTeachers.startDate,
      endDate: classSubjectTeachers.endDate,
    })
    .from(classSubjectTeachers)
    .innerJoin(subjects, eq(classSubjectTeachers.subjectId, subjects.id))
    .innerJoin(staff, eq(classSubjectTeachers.staffId, staff.id))
    .where(and(...conditions))
    .orderBy(asc(subjects.name));
}

/** Assign a teacher to a class/subject. Validates class, subject, staff. */
export async function assignSubjectTeacher(
  auth: AuthenticatedUser,
  input: { classId: string; subjectId: string; staffId: string; startDate?: string },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);

  const [classRow] = await db
    .select({ id: classes.id, sessionId: classes.sessionId })
    .from(classes)
    .where(eq(classes.id, input.classId))
    .limit(1);
  if (!classRow) throw new NotFoundError('Class');

  const [subjectRow] = await db
    .select({ id: subjects.id })
    .from(subjects)
    .where(eq(subjects.id, input.subjectId))
    .limit(1);
  if (!subjectRow) throw new NotFoundError('Subject');

  const [staffRow] = await db
    .select({ id: staff.id, status: staff.status })
    .from(staff)
    .where(eq(staff.id, input.staffId))
    .limit(1);
  if (!staffRow) throw new NotFoundError('Staff');

  // Does this class/subject already have an active teacher?
  const [active] = await db
    .select({ id: classSubjectTeachers.id })
    .from(classSubjectTeachers)
    .where(
      and(
        eq(classSubjectTeachers.classId, input.classId),
        eq(classSubjectTeachers.subjectId, input.subjectId),
        sql`${classSubjectTeachers.endDate} IS NULL`,
      ),
    )
    .limit(1);

  if (active) {
    throw new ConflictError('This class/subject already has an active teacher.');
  }

  const [created] = await db
    .insert(classSubjectTeachers)
    .values({
      classId: input.classId,
      subjectId: input.subjectId,
      staffId: input.staffId,
      assignedBy: auth.userId,
      startDate: input.startDate ?? new Date().toISOString().slice(0, 10),
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'SUBJECT_TEACHER_ASSIGNED',
    entityType: 'class_subject_teachers',
    entityId: created!.id,
    newValue: {
      classId: input.classId,
      subjectId: input.subjectId,
      staffId: input.staffId,
    },
    ip,
  });

  return created!;
}

/**
 * Close an active assignment (teacher replaced). Sets endDate and repoints any
 * DRAFT result sheet and unfinished DRAFT lesson notes to the new assignment
 * when one is provided, so teachers keep editing what they own.
 */
export async function closeSubjectTeacherAssignment(
  auth: AuthenticatedUser,
  assignmentId: string,
  input: { endDate: string; replacementAssignmentId?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);

  const [assignment] = await db
    .select()
    .from(classSubjectTeachers)
    .where(eq(classSubjectTeachers.id, assignmentId))
    .limit(1);
  if (!assignment) throw new NotFoundError('Assignment');
  if (assignment.endDate) throw new BadRequestError('Assignment is already closed.');

  await db.transaction(async (tx) => {
    await tx
      .update(classSubjectTeachers)
      .set({ endDate: input.endDate, updatedAt: new Date() })
      .where(eq(classSubjectTeachers.id, assignmentId));

    if (input.replacementAssignmentId) {
      const [replacement] = await tx
        .select()
        .from(classSubjectTeachers)
        .where(eq(classSubjectTeachers.id, input.replacementAssignmentId))
        .limit(1);
      if (!replacement) throw new NotFoundError('Replacement assignment');
      if (
        replacement.classId !== assignment.classId ||
        replacement.subjectId !== assignment.subjectId
      ) {
        throw new BadRequestError(
          'Replacement assignment must be for the same class and subject.',
        );
      }

      await tx
        .update(resultSheets)
        .set({ classSubjectTeacherId: input.replacementAssignmentId, updatedAt: new Date() })
        .where(
          and(
            eq(resultSheets.classSubjectTeacherId, assignmentId),
            eq(resultSheets.status, 'DRAFT'),
          ),
        );
    }
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'SUBJECT_TEACHER_ASSIGNMENT_CLOSED',
    entityType: 'class_subject_teachers',
    entityId: assignmentId,
    oldValue: { endDate: null },
    newValue: { endDate: input.endDate },
    ip,
  });

  return { closed: true };
}

export async function listStaffTeachingAssignments(
  auth: AuthenticatedUser,
  staffId: string,
) {
  assertPermission(auth, PERMISSIONS.STAFF_READ);

  const [staffRow] = await db
    .select({ id: staff.id })
    .from(staff)
    .where(eq(staff.id, staffId))
    .limit(1);
  if (!staffRow) throw new NotFoundError('Staff');

  const subjectRows = await db
    .select({
      id: classSubjectTeachers.id,
      classId: classSubjectTeachers.classId,
      subjectId: classSubjectTeachers.subjectId,
      subjectName: subjects.name,
      startDate: classSubjectTeachers.startDate,
      endDate: classSubjectTeachers.endDate,
    })
    .from(classSubjectTeachers)
    .innerJoin(subjects, eq(classSubjectTeachers.subjectId, subjects.id))
    .where(eq(classSubjectTeachers.staffId, staffId))
    .orderBy(asc(classSubjectTeachers.startDate));

  return { subjects: subjectRows };
}
