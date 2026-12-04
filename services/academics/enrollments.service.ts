import 'server-only';

import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm';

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
  academicSessions,
  classLevels,
  classes,
  enrollmentClassHistory,
  enrollments,
  students,
  studentSubjects,
  subjects,
  terms,
} from '@/db/schema';

type EnrollmentRow = typeof enrollments.$inferSelect;

export async function getEnrollmentOrThrow(enrollmentId: string): Promise<EnrollmentRow> {
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.id, enrollmentId))
    .limit(1);
  if (!enrollment) throw new NotFoundError('Enrollment');
  return enrollment;
}

export async function listEnrollments(
  auth: AuthenticatedUser,
  query: {
    page: number;
    limit: number;
    offset: number;
    sessionId?: string;
    classLevelId?: string;
    classId?: string;
    studentId?: string;
    status?: 'PENDING_PLACEMENT' | 'ACTIVE' | 'ENDED';
  },
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const conditions = [];
  if (query.sessionId) conditions.push(eq(enrollments.sessionId, query.sessionId));
  if (query.classLevelId) conditions.push(eq(enrollments.classLevelId, query.classLevelId));
  if (query.classId) conditions.push(eq(enrollments.classId, query.classId));
  if (query.studentId) conditions.push(eq(enrollments.studentId, query.studentId));
  if (query.status) conditions.push(eq(enrollments.status, query.status));

  const where = conditions.length ? and(...conditions) : undefined;

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(enrollments)
    .where(where);

  const items = await db
    .select({
      id: enrollments.id,
      studentId: enrollments.studentId,
      regNo: students.regNo,
      firstName: students.firstName,
      lastName: students.lastName,
      classLevelId: enrollments.classLevelId,
      classLevelName: classLevels.name,
      classId: enrollments.classId,
      classArm: classes.arm,
      sessionId: enrollments.sessionId,
      sessionName: academicSessions.name,
      status: enrollments.status,
      startedAt: enrollments.startedAt,
      endedAt: enrollments.endedAt,
      endReason: enrollments.endReason,
    })
    .from(enrollments)
    .innerJoin(students, eq(enrollments.studentId, students.id))
    .innerJoin(classLevels, eq(enrollments.classLevelId, classLevels.id))
    .innerJoin(academicSessions, eq(enrollments.sessionId, academicSessions.id))
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .where(where)
    .orderBy(desc(enrollments.createdAt))
    .limit(query.limit)
    .offset(query.offset);

  return { items, total: countRow?.count ?? 0 };
}

export async function getEnrollment(auth: AuthenticatedUser, enrollmentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const enrollment = await getEnrollmentOrThrow(enrollmentId);

  const [detail] = await db
    .select({
      id: enrollments.id,
      studentId: enrollments.studentId,
      regNo: students.regNo,
      firstName: students.firstName,
      lastName: students.lastName,
      classLevelId: enrollments.classLevelId,
      classLevelName: classLevels.name,
      classId: enrollments.classId,
      classArm: classes.arm,
      sessionId: enrollments.sessionId,
      sessionName: academicSessions.name,
      status: enrollments.status,
      startedAt: enrollments.startedAt,
      endedAt: enrollments.endedAt,
      endReason: enrollments.endReason,
    })
    .from(enrollments)
    .innerJoin(students, eq(enrollments.studentId, students.id))
    .innerJoin(classLevels, eq(enrollments.classLevelId, classLevels.id))
    .innerJoin(academicSessions, eq(enrollments.sessionId, academicSessions.id))
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .where(eq(enrollments.id, enrollmentId))
    .limit(1);

  return detail ?? enrollment;
}

/**
 * Create an enrollment. One per student per session (DB unique index is the
 * final guard). The student must exist and be ACTIVE; the session must exist.
 */
export async function createEnrollment(
  auth: AuthenticatedUser,
  input: {
    studentId: string;
    sessionId: string;
    classLevelId: string;
    classId?: string | null;
  },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ENROLLMENTS_MANAGE);

  const [student] = await db
    .select({ id: students.id, status: students.status })
    .from(students)
    .where(eq(students.id, input.studentId))
    .limit(1);
  if (!student) throw new NotFoundError('Student');
  if (student.status !== 'ACTIVE') {
    throw new BadRequestError('Only ACTIVE students can be enrolled.');
  }

  const [session] = await db
    .select({ id: academicSessions.id })
    .from(academicSessions)
    .where(eq(academicSessions.id, input.sessionId))
    .limit(1);
  if (!session) throw new NotFoundError('Academic session');

  await getClassLevelOrThrowInternal(input.classLevelId);

  if (input.classId) {
    await validateClassPlacement(input.classId, input.sessionId, input.classLevelId);
  }

  const [existing] = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(
      and(eq(enrollments.studentId, input.studentId), eq(enrollments.sessionId, input.sessionId)),
    )
    .limit(1);
  if (existing) {
    throw new ConflictError(
      'This student already has an enrollment for this academic session.',
    );
  }

  const [created] = await db
    .insert(enrollments)
    .values({
      studentId: input.studentId,
      sessionId: input.sessionId,
      classLevelId: input.classLevelId,
      classId: input.classId ?? null,
      status: input.classId ? 'ACTIVE' : 'PENDING_PLACEMENT',
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'ENROLLMENT_CREATED',
    entityType: 'enrollments',
    entityId: created!.id,
    newValue: {
      studentId: input.studentId,
      sessionId: input.sessionId,
      classLevelId: input.classLevelId,
      classId: input.classId ?? null,
    },
    ip,
  });

  return created!;
}

/** Place a PENDING_PLACEMENT enrollment into a class arm. */
export async function placeEnrollment(
  auth: AuthenticatedUser,
  enrollmentId: string,
  input: { classId: string },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ENROLLMENTS_MANAGE);
  const enrollment = await getEnrollmentOrThrow(enrollmentId);

  if (enrollment.status !== 'PENDING_PLACEMENT') {
    throw new BadRequestError('Only PENDING_PLACEMENT enrollments can be placed.');
  }
  if (enrollment.classId) {
    throw new BadRequestError('Enrollment already has a class assigned.');
  }

  await validateClassPlacement(input.classId, enrollment.sessionId, enrollment.classLevelId);

  const [updated] = await db
    .update(enrollments)
    .set({ classId: input.classId, status: 'ACTIVE' })
    .where(eq(enrollments.id, enrollmentId))
    .returning();

  await db
    .insert(enrollmentClassHistory)
    .values({
      enrollmentId,
      fromClassId: null,
      toClassId: input.classId,
      changedBy: auth.userId,
      reason: 'Initial placement',
    });

  await writeAudit({
    actorId: auth.userId,
    action: 'ENROLLMENT_PLACED',
    entityType: 'enrollments',
    entityId: enrollmentId,
    oldValue: { classId: null, status: 'PENDING_PLACEMENT' },
    newValue: { classId: input.classId, status: 'ACTIVE' },
    ip,
  });

  return updated!;
}

/**
 * Move an ACTIVE enrollment to another arm of the SAME level in the SAME
 * session. Never creates a second enrollment; always writes history.
 */
export async function changeEnrollmentClass(
  auth: AuthenticatedUser,
  enrollmentId: string,
  input: { toClassId: string; effectiveFromTermId?: string | null; reason?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ENROLLMENTS_MANAGE);
  const enrollment = await getEnrollmentOrThrow(enrollmentId);

  if (enrollment.status !== 'ACTIVE') {
    throw new BadRequestError('Only ACTIVE enrollments can change class.');
  }
  if (!enrollment.classId) {
    throw new BadRequestError('Enrollment has no class assigned yet.');
  }
  if (input.toClassId === enrollment.classId) {
    throw new BadRequestError('The student is already in this class.');
  }

  await validateClassPlacement(input.toClassId, enrollment.sessionId, enrollment.classLevelId);

  if (input.effectiveFromTermId) {
    const [term] = await db
      .select({ id: terms.id, sessionId: terms.sessionId })
      .from(terms)
      .where(eq(terms.id, input.effectiveFromTermId))
      .limit(1);
    if (!term) throw new NotFoundError('Term');
    if (term.sessionId !== enrollment.sessionId) {
      throw new BadRequestError('Term does not belong to the enrollment session.');
    }
  }

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(enrollments)
      .set({ classId: input.toClassId })
      .where(eq(enrollments.id, enrollmentId))
      .returning();

    await tx.insert(enrollmentClassHistory).values({
      enrollmentId,
      fromClassId: enrollment.classId,
      toClassId: input.toClassId,
      effectiveFromTermId: input.effectiveFromTermId ?? null,
      reason: input.reason ?? null,
      changedBy: auth.userId,
    });

    return row!;
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'ENROLLMENT_CLASS_CHANGED',
    entityType: 'enrollments',
    entityId: enrollmentId,
    oldValue: { classId: enrollment.classId },
    newValue: { classId: input.toClassId },
    ip,
  });

  return updated;
}

/** End an enrollment early (student leaves the school mid-session). */
export async function withdrawEnrollment(
  auth: AuthenticatedUser,
  enrollmentId: string,
  input: { endReason: 'WITHDRAWN' | 'TRANSFERRED'; endedAt?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ENROLLMENTS_MANAGE);
  const enrollment = await getEnrollmentOrThrow(enrollmentId);

  if (enrollment.status === 'ENDED') {
    throw new BadRequestError('Enrollment has already ended.');
  }

  const endedAt = input.endedAt ?? new Date().toISOString().slice(0, 10);

  const [updated] = await db
    .update(enrollments)
    .set({
      status: 'ENDED',
      endReason: input.endReason,
      endedAt,
    })
    .where(eq(enrollments.id, enrollmentId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'ENROLLMENT_WITHDRAWN',
    entityType: 'enrollments',
    entityId: enrollmentId,
    oldValue: { status: enrollment.status },
    newValue: { status: 'ENDED', endReason: input.endReason, endedAt },
    ip,
  });

  return updated!;
}

/** Explicitly complete an enrollment (graduation / final year done). */
export async function completeEnrollment(
  auth: AuthenticatedUser,
  enrollmentId: string,
  input: { endReason: 'GRADUATED' | 'PROMOTED' | 'REPEATED'; endedAt?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ENROLLMENTS_MANAGE);
  const enrollment = await getEnrollmentOrThrow(enrollmentId);

  if (enrollment.status === 'ENDED') {
    throw new BadRequestError('Enrollment has already ended.');
  }

  const endedAt = input.endedAt ?? new Date().toISOString().slice(0, 10);

  const [updated] = await db
    .update(enrollments)
    .set({
      status: 'ENDED',
      endReason: input.endReason,
      endedAt,
    })
    .where(eq(enrollments.id, enrollmentId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'ENROLLMENT_COMPLETED',
    entityType: 'enrollments',
    entityId: enrollmentId,
    oldValue: { status: enrollment.status },
    newValue: { status: 'ENDED', endReason: input.endReason, endedAt },
    ip,
  });

  return updated!;
}

export async function getEnrollmentClassHistory(enrollmentId: string) {
  return db
    .select({
      id: enrollmentClassHistory.id,
      fromClassId: enrollmentClassHistory.fromClassId,
      toClassId: enrollmentClassHistory.toClassId,
      toClassArm: classes.arm,
      effectiveFromTermId: enrollmentClassHistory.effectiveFromTermId,
      reason: enrollmentClassHistory.reason,
      changedAt: enrollmentClassHistory.changedAt,
    })
    .from(enrollmentClassHistory)
    .leftJoin(classes, eq(enrollmentClassHistory.toClassId, classes.id))
    .where(eq(enrollmentClassHistory.enrollmentId, enrollmentId))
    .orderBy(asc(enrollmentClassHistory.changedAt));
}

export async function listEnrollmentClassHistory(
  auth: AuthenticatedUser,
  enrollmentId: string,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getEnrollmentOrThrow(enrollmentId);
  return getEnrollmentClassHistory(enrollmentId);
}

/* ------------------------------------------------------------------ */
/* Subject registration (per enrollment / session)                     */
/* ------------------------------------------------------------------ */

export async function listEnrollmentSubjects(
  auth: AuthenticatedUser,
  enrollmentId: string,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getEnrollmentOrThrow(enrollmentId);

  return db
    .select({
      subjectId: studentSubjects.subjectId,
      name: subjects.name,
      code: subjects.code,
    })
    .from(studentSubjects)
    .innerJoin(subjects, eq(studentSubjects.subjectId, subjects.id))
    .where(eq(studentSubjects.enrollmentId, enrollmentId))
    .orderBy(asc(subjects.name));
}

/** Replaces the student's subject set for this enrollment in one transaction. */
export async function setEnrollmentSubjects(
  auth: AuthenticatedUser,
  enrollmentId: string,
  subjectIds: string[],
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ENROLLMENTS_MANAGE);
  const enrollment = await getEnrollmentOrThrow(enrollmentId);
  if (enrollment.status === 'ENDED') {
    throw new BadRequestError('Subject registration is closed for ENDED enrollments.');
  }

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

  await db.transaction(async (tx) => {
    await tx
      .delete(studentSubjects)
      .where(eq(studentSubjects.enrollmentId, enrollmentId));
    if (unique.length > 0) {
      await tx
        .insert(studentSubjects)
        .values(unique.map((subjectId) => ({ enrollmentId, subjectId })));
    }
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'ENROLLMENT_SUBJECTS_SET',
    entityType: 'enrollments',
    entityId: enrollmentId,
    newValue: { subjectIds: unique },
    ip,
  });

  return { count: unique.length };
}

/* ------------------------------------------------------------------ */
/* Internal helpers                                                    */
/* ------------------------------------------------------------------ */

async function getClassLevelOrThrowInternal(classLevelId: string) {
  const [level] = await db
    .select({ id: classLevels.id })
    .from(classLevels)
    .where(eq(classLevels.id, classLevelId))
    .limit(1);
  if (!level) throw new NotFoundError('Class level');
  return level;
}

/**
 * The DB composite FK (class_id, session_id, class_level_id) enforces this too;
 * we check first for a friendly error.
 */
async function validateClassPlacement(
  classId: string,
  sessionId: string,
  classLevelId: string,
) {
  const [classRow] = await db
    .select({
      id: classes.id,
      sessionId: classes.sessionId,
      levelId: classes.levelId,
      isArchived: classes.isArchived,
    })
    .from(classes)
    .where(eq(classes.id, classId))
    .limit(1);
  if (!classRow) throw new NotFoundError('Class');
  if (classRow.sessionId !== sessionId) {
    throw new BadRequestError('Class does not belong to the enrollment session.');
  }
  if (classRow.levelId !== classLevelId) {
    throw new BadRequestError('Class arm does not match the enrollment class level.');
  }
  if (classRow.isArchived) {
    throw new BadRequestError('Class is archived and cannot accept placements.');
  }
}

/** Used by the promote service: fetch the ACTIVE/PENDING enrollment in a session. */
export async function getActiveEnrollmentForSession(studentId: string, sessionId: string) {
  const [row] = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.studentId, studentId),
        eq(enrollments.sessionId, sessionId),
        isNull(enrollments.endedAt),
      ),
    )
    .limit(1);
  return row ?? null;
}
