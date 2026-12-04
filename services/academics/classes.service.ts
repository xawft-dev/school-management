import 'server-only';

import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';

import type { AuthenticatedUser } from '@/common/auth/session';
import { assertPermission, PERMISSIONS } from '@/common/guards/permissions';
import { BadRequestError, ConflictError, NotFoundError } from '@/common/errors/api-error';
import { writeAudit } from '@/common/audit/audit';
import { db } from '@/db';
import {
  academicSessions,
  classLevels,
  classTeacherAssignments,
  classes,
  enrollments,
  levelSubjects,
  staff,
  subjects,
} from '@/db/schema';

/* ------------------------------------------------------------------ */
/* Class levels                                                        */
/* ------------------------------------------------------------------ */

export async function listClassLevels(auth: AuthenticatedUser) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  return db.select().from(classLevels).orderBy(asc(classLevels.rank));
}

export async function getClassLevelOrThrow(classLevelId: string) {
  const [level] = await db
    .select()
    .from(classLevels)
    .where(eq(classLevels.id, classLevelId))
    .limit(1);
  if (!level) throw new NotFoundError('Class level');
  return level;
}

export async function getClassLevel(auth: AuthenticatedUser, classLevelId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  return getClassLevelOrThrow(classLevelId);
}

export async function createClassLevel(
  auth: AuthenticatedUser,
  input: { name: string; section: string; rank: number; nextClassLevelId?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);

  const [created] = await db
    .insert(classLevels)
    .values({
      name: input.name,
      section: input.section as typeof classLevels.$inferInsert.section,
      rank: input.rank,
      nextClassLevelId: input.nextClassLevelId ?? null,
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'CLASS_LEVEL_CREATED',
    entityType: 'class_levels',
    entityId: created!.id,
    newValue: { name: created!.name, rank: created!.rank },
    ip,
  });

  return created!;
}

export async function updateClassLevel(
  auth: AuthenticatedUser,
  classLevelId: string,
  input: { name?: string; section?: string; rank?: number; nextClassLevelId?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getClassLevelOrThrow(classLevelId);

  const nextClassLevelId =
    input.nextClassLevelId === undefined ? existing.nextClassLevelId : input.nextClassLevelId;
  if (nextClassLevelId && nextClassLevelId === classLevelId) {
    throw new BadRequestError('A class level cannot promote into itself.');
  }

  const [updated] = await db
    .update(classLevels)
    .set({
      name: input.name ?? existing.name,
      section: (input.section as typeof classLevels.$inferInsert.section) ?? existing.section,
      rank: input.rank ?? existing.rank,
      nextClassLevelId,
    })
    .where(eq(classLevels.id, classLevelId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'CLASS_LEVEL_UPDATED',
    entityType: 'class_levels',
    entityId: classLevelId,
    oldValue: { name: existing.name, rank: existing.rank },
    newValue: { name: updated!.name, rank: updated!.rank },
    ip,
  });

  return updated!;
}

/* ------------------------------------------------------------------ */
/* Level subjects                                                      */
/* ------------------------------------------------------------------ */

export async function listLevelSubjects(auth: AuthenticatedUser, classLevelId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getClassLevelOrThrow(classLevelId);

  return db
    .select({
      subjectId: subjects.id,
      subjectName: subjects.name,
      subjectCode: subjects.code,
      isCompulsory: levelSubjects.isCompulsory,
    })
    .from(levelSubjects)
    .innerJoin(subjects, eq(levelSubjects.subjectId, subjects.id))
    .where(eq(levelSubjects.levelId, classLevelId))
    .orderBy(asc(subjects.name));
}

/** Replaces the full subject list for the level in one transaction. */
export async function setLevelSubjects(
  auth: AuthenticatedUser,
  classLevelId: string,
  subjectIds: string[],
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  await getClassLevelOrThrow(classLevelId);

  const unique = Array.from(new Set(subjectIds));
  if (unique.length > 0) {
    const found = await db
      .select({ id: subjects.id })
      .from(subjects)
      .where(inArray(subjects.id, unique));
    if (found.length !== unique.length) {
      throw new BadRequestError('One or more subjects do not exist.');
    }
  }

  const assigned = await db.transaction(async (tx) => {
    await tx.delete(levelSubjects).where(eq(levelSubjects.levelId, classLevelId));
    if (unique.length === 0) return 0;
    const rows = await tx
      .insert(levelSubjects)
      .values(unique.map((subjectId) => ({ levelId: classLevelId, subjectId })))
      .returning();
    return rows.length;
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'LEVEL_SUBJECTS_SET',
    entityType: 'class_levels',
    entityId: classLevelId,
    newValue: { subjectIds: unique },
    ip,
  });

  return { count: assigned };
}

/* ------------------------------------------------------------------ */
/* Classes (level + arm in one session)                                */
/* ------------------------------------------------------------------ */

export async function listClasses(
  auth: AuthenticatedUser,
  query: { sessionId?: string; levelId?: string },
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const conditions = [];
  if (query.sessionId) conditions.push(eq(classes.sessionId, query.sessionId));
  if (query.levelId) conditions.push(eq(classes.levelId, query.levelId));

  return db
    .select({
      id: classes.id,
      sessionId: classes.sessionId,
      sessionName: academicSessions.name,
      levelId: classes.levelId,
      levelName: classLevels.name,
      arm: classes.arm,
      capacity: classes.capacity,
      isArchived: classes.isArchived,
    })
    .from(classes)
    .innerJoin(classLevels, eq(classes.levelId, classLevels.id))
    .innerJoin(academicSessions, eq(classes.sessionId, academicSessions.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(classLevels.rank), asc(classes.arm));
}

export async function getClassOrThrow(classId: string) {
  const [row] = await db
    .select({
      id: classes.id,
      sessionId: classes.sessionId,
      levelId: classes.levelId,
      arm: classes.arm,
      capacity: classes.capacity,
      isArchived: classes.isArchived,
      levelName: classLevels.name,
    })
    .from(classes)
    .innerJoin(classLevels, eq(classes.levelId, classLevels.id))
    .where(eq(classes.id, classId))
    .limit(1);
  if (!row) throw new NotFoundError('Class');
  return row;
}

export async function getClass(auth: AuthenticatedUser, classId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  return getClassOrThrow(classId);
}

export async function createClass(
  auth: AuthenticatedUser,
  input: { sessionId: string; levelId: string; arm: string; capacity?: number | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  await getClassLevelOrThrow(input.levelId);

  const [created] = await db
    .insert(classes)
    .values({
      sessionId: input.sessionId,
      levelId: input.levelId,
      arm: input.arm,
      capacity: input.capacity ?? null,
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'CLASS_CREATED',
    entityType: 'classes',
    entityId: created!.id,
    newValue: { sessionId: input.sessionId, levelId: input.levelId, arm: input.arm },
    ip,
  });

  return created!;
}

export async function updateClass(
  auth: AuthenticatedUser,
  classId: string,
  input: { arm?: string; capacity?: number | null; isArchived?: boolean },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getClassOrThrow(classId);

  const [updated] = await db
    .update(classes)
    .set({
      arm: input.arm ?? existing.arm,
      capacity: input.capacity === undefined ? existing.capacity : input.capacity,
      isArchived: input.isArchived ?? existing.isArchived,
    })
    .where(eq(classes.id, classId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'CLASS_UPDATED',
    entityType: 'classes',
    entityId: classId,
    oldValue: { arm: existing.arm, isArchived: existing.isArchived },
    newValue: { arm: updated!.arm, isArchived: updated!.isArchived },
    ip,
  });

  return updated!;
}

/** Active enrollments of a class, newest first. */
export async function listClassStudents(
  auth: AuthenticatedUser,
  classId: string,
  options?: { limit?: number; offset?: number },
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getClassOrThrow(classId);

  return db
    .select({
      enrollmentId: enrollments.id,
      studentId: enrollments.studentId,
    })
    .from(enrollments)
    .where(eq(enrollments.classId, classId))
    .limit(options?.limit ?? 200)
    .offset(options?.offset ?? 0);
}

/* ------------------------------------------------------------------ */
/* Class-teacher (form teacher) assignments                            */
/* ------------------------------------------------------------------ */

export async function listClassTeachers(auth: AuthenticatedUser, classId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getClassOrThrow(classId);

  return db
    .select({
      id: classTeacherAssignments.id,
      staffId: classTeacherAssignments.staffId,
      staffName: sql<string>`${staff.firstName} || ' ' || ${staff.lastName}`,
      isPrimary: classTeacherAssignments.isPrimary,
      startDate: classTeacherAssignments.startDate,
      endDate: classTeacherAssignments.endDate,
      sessionId: classTeacherAssignments.sessionId,
    })
    .from(classTeacherAssignments)
    .innerJoin(staff, eq(classTeacherAssignments.staffId, staff.id))
    .where(eq(classTeacherAssignments.classId, classId))
    .orderBy(asc(classTeacherAssignments.startDate));
}

/**
 * Assign a form teacher to a class. One ACTIVE class-teacher assignment per
 * teacher across the school and one active primary per class are enforced by
 * partial unique indexes; we check first for friendly errors.
 */
export async function assignClassTeacher(
  auth: AuthenticatedUser,
  input: {
    classId: string;
    staffId: string;
    isPrimary?: boolean;
    startDate?: string;
  },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const cls = await getClassOrThrow(input.classId);

  const [staffRow] = await db
    .select({ id: staff.id, status: staff.status })
    .from(staff)
    .where(eq(staff.id, input.staffId))
    .limit(1);
  if (!staffRow) throw new NotFoundError('Staff');
  if (staffRow.status !== 'ACTIVE') {
    throw new BadRequestError('Only ACTIVE staff can be assigned as class teachers.');
  }

  const [activeForStaff] = await db
    .select({ id: classTeacherAssignments.id })
    .from(classTeacherAssignments)
    .where(
      and(
        eq(classTeacherAssignments.staffId, input.staffId),
        isNull(classTeacherAssignments.endDate),
      ),
    )
    .limit(1);
  if (activeForStaff) {
    throw new ConflictError('This staff member already has an active class assignment.');
  }

  if (input.isPrimary) {
    const [activePrimary] = await db
      .select({ id: classTeacherAssignments.id })
      .from(classTeacherAssignments)
      .where(
        and(
          eq(classTeacherAssignments.classId, input.classId),
          eq(classTeacherAssignments.isPrimary, true),
          isNull(classTeacherAssignments.endDate),
        ),
      )
      .limit(1);
    if (activePrimary) {
      throw new ConflictError('This class already has an active primary class teacher.');
    }
  }

  const [created] = await db
    .insert(classTeacherAssignments)
    .values({
      classId: input.classId,
      staffId: input.staffId,
      sessionId: cls.sessionId,
      assignedBy: auth.userId,
      isPrimary: input.isPrimary ?? false,
      startDate: input.startDate ?? new Date().toISOString().slice(0, 10),
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'CLASS_TEACHER_ASSIGNED',
    entityType: 'class_teacher_assignments',
    entityId: created!.id,
    newValue: { classId: input.classId, staffId: input.staffId, isPrimary: input.isPrimary ?? false },
    ip,
  });

  return created!;
}

/** Close a class-teacher assignment (end date, never deleted). */
export async function closeClassTeacherAssignment(
  auth: AuthenticatedUser,
  assignmentId: string,
  input: { endDate: string },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);

  const [assignment] = await db
    .select()
    .from(classTeacherAssignments)
    .where(eq(classTeacherAssignments.id, assignmentId))
    .limit(1);
  if (!assignment) throw new NotFoundError('Class teacher assignment');
  if (assignment.endDate) throw new BadRequestError('Assignment is already closed.');

  const [updated] = await db
    .update(classTeacherAssignments)
    .set({ endDate: input.endDate, updatedAt: new Date() })
    .where(eq(classTeacherAssignments.id, assignmentId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'CLASS_TEACHER_ASSIGNMENT_CLOSED',
    entityType: 'class_teacher_assignments',
    entityId: assignmentId,
    oldValue: { endDate: null },
    newValue: { endDate: input.endDate },
    ip,
  });

  return updated!;
}
