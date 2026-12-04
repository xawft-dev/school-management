import 'server-only';

import { db } from '@/db';
import {
  academicSessions,
  attendanceEntries,
  attendanceSessions,
  classLevels,
  classes,
  enrollmentClassHistory,
  enrollments,
  parents,
  studentDocuments,
  studentGuardians,
  students,
  resultSheets,
  resultSummaries,
  subjects,
  terms,
  users,
} from '@/db/schema';
import { and, count, desc, eq, ilike, inArray, or } from 'drizzle-orm';

import { writeAudit } from '@/common/audit/audit';
import {
  generateTemporaryPassword,
  hashPassword,
  tempPasswordExpiry,
} from '@/common/auth/tokens';
import { getOptionalAuth, requireAuth, type AuthenticatedUser } from '@/common/auth/session';
import { ConflictError, ForbiddenError, NotFoundError } from '@/common/errors/api-error';
import { assertPermission, PERMISSIONS } from '@/common/guards/permissions';
import { paginationOffset, type PaginationInput } from '@/common/validation/pagination';
import { nextCounterValue } from '@/common/utils/counters';
import { getFinancialSummaryForStudent } from '@/services/finance/finance-summary.service';

type StudentStatus = (typeof students.status.enumValues)[number];
type Gender = (typeof students.gender.enumValues)[number];

export interface CreateStudentInput {
  firstName: string;
  lastName: string;
  otherNames?: string | null;
  gender?: Gender | null;
  dateOfBirth?: string | null;
  previousSchool?: string | null;
  medicalNotes?: string | null;
  admittedAt?: string | null;
  sessionId?: string | null;
  classLevelId?: string | null;
}

export interface UpdateStudentInput {
  firstName?: string;
  lastName?: string;
  otherNames?: string | null;
  gender?: Gender | null;
  dateOfBirth?: string | null;
  photoKey?: string | null;
  previousSchool?: string | null;
  medicalNotes?: string | null;
}

export interface ListStudentsQuery extends PaginationInput {
  status?: StudentStatus;
  sessionId?: string;
  classLevelId?: string;
  classId?: string;
}

export async function listStudents(auth: AuthenticatedUser, query: ListStudentsQuery) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);

  const conditions = [];
  if (query.status) conditions.push(eq(students.status, query.status));
  if (query.sessionId) conditions.push(eq(enrollments.sessionId, query.sessionId));
  if (query.classLevelId) conditions.push(eq(enrollments.classLevelId, query.classLevelId));
  if (query.classId) conditions.push(eq(enrollments.classId, query.classId));
  if (query.search) {
    conditions.push(
      or(
        ilike(students.firstName, `%${query.search}%`),
        ilike(students.lastName, `%${query.search}%`),
        ilike(students.regNo, `%${query.search}%`),
      ),
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select({
      id: students.id,
      regNo: students.regNo,
      firstName: students.firstName,
      lastName: students.lastName,
      otherNames: students.otherNames,
      gender: students.gender,
      status: students.status,
      photoKey: students.photoKey,
      admittedAt: students.admittedAt,
      enrollmentId: enrollments.id,
      enrollmentStatus: enrollments.status,
      classLevelName: classLevels.name,
      classArm: classes.arm,
      sessionId: enrollments.sessionId,
      sessionName: academicSessions.name,
    })
    .from(students)
    .innerJoin(enrollments, eq(enrollments.studentId, students.id))
    .innerJoin(academicSessions, eq(enrollments.sessionId, academicSessions.id))
    .innerJoin(classLevels, eq(enrollments.classLevelId, classLevels.id))
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .where(where)
    .orderBy(desc(students.createdAt), students.id)
    .limit(query.limit)
    .offset(paginationOffset(query));

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(students)
    .innerJoin(enrollments, eq(enrollments.studentId, students.id))
    .where(where);

  return { items: rows, total };
}

export async function createStudent(
  auth: AuthenticatedUser,
  input: CreateStudentInput,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_MANAGE);

  const temporaryPassword = generateTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);

  const created = await db.transaction(async (tx) => {
    const year = new Date().getFullYear();
    const counterValue = await nextCounterValue(`reg:${year}`);
    const regNo = `STU-${year}-${String(counterValue).padStart(4, '0')}`;

    const [user] = await tx
      .insert(users)
      .values({
        regNo,
        passwordHash,
        mustChangePassword: true,
        tempPasswordExpiresAt: tempPasswordExpiry(),
      })
      .returning();

    const [student] = await tx
      .insert(students)
      .values({
        userId: user!.id,
        regNo,
        firstName: input.firstName,
        lastName: input.lastName,
        otherNames: input.otherNames ?? null,
        gender: input.gender ?? null,
        dateOfBirth: input.dateOfBirth ?? null,
        previousSchool: input.previousSchool ?? null,
        medicalNotes: input.medicalNotes ?? null,
        admittedAt: input.admittedAt ?? new Date().toISOString().slice(0, 10),
      })
      .returning();

    if (input.sessionId && input.classLevelId) {
      const [session] = await tx
        .select()
        .from(academicSessions)
        .where(eq(academicSessions.id, input.sessionId))
        .limit(1);
      if (!session) throw new NotFoundError('Academic session');

      await tx.insert(enrollments).values({
        studentId: student!.id,
        classLevelId: input.classLevelId,
        sessionId: input.sessionId,
        status: 'PENDING_PLACEMENT',
      });
    }

    return { student: student!, regNo, temporaryPassword };
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'STUDENT_CREATED',
    entityType: 'students',
    entityId: created.student.id,
    newValue: { regNo: created.regNo },
    ip,
  });

  return { ...created.student, temporaryPassword: created.temporaryPassword };
}

export async function getStudentOrThrow(studentId: string) {
  const [student] = await db
    .select()
    .from(students)
    .where(eq(students.id, studentId))
    .limit(1);
  if (!student) throw new NotFoundError('Student');
  return student;
}

export async function getStudent(auth: AuthenticatedUser, studentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  return getStudentOrThrow(studentId);
}

export async function updateStudent(
  auth: AuthenticatedUser,
  studentId: string,
  input: UpdateStudentInput,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_MANAGE);
  const existing = await getStudentOrThrow(studentId);

  const [updated] = await db
    .update(students)
    .set({
      firstName: input.firstName ?? existing.firstName,
      lastName: input.lastName ?? existing.lastName,
      otherNames: input.otherNames === undefined ? existing.otherNames : input.otherNames,
      gender: input.gender === undefined ? existing.gender : input.gender,
      dateOfBirth: input.dateOfBirth === undefined ? existing.dateOfBirth : input.dateOfBirth,
      photoKey: input.photoKey === undefined ? existing.photoKey : input.photoKey,
      previousSchool: input.previousSchool === undefined ? existing.previousSchool : input.previousSchool,
      medicalNotes: input.medicalNotes === undefined ? existing.medicalNotes : input.medicalNotes,
      updatedAt: new Date(),
    })
    .where(eq(students.id, studentId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'STUDENT_UPDATED',
    entityType: 'students',
    entityId: studentId,
    oldValue: { firstName: existing.firstName, lastName: existing.lastName },
    newValue: { firstName: updated!.firstName, lastName: updated!.lastName },
    ip,
  });

  return updated!;
}

export async function setStudentStatus(
  auth: AuthenticatedUser,
  studentId: string,
  status: StudentStatus,
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.STUDENTS_MANAGE);
  const existing = await getStudentOrThrow(studentId);

  if (status !== 'ACTIVE') {
    const openEnrollments = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(
        and(
          eq(enrollments.studentId, studentId),
          inArray(enrollments.status, ['PENDING_PLACEMENT', 'ACTIVE']),
        ),
      );
    if (openEnrollments.length > 0) {
      throw new ConflictError('End the student\u2019s current enrollment before changing their status.');
    }
  }

  const [updated] = await db
    .update(students)
    .set({ status, updatedAt: new Date() })
    .where(eq(students.id, studentId))
    .returning({ id: students.id, status: students.status });

  await writeAudit({
    actorId: auth.userId,
    action: 'STUDENT_STATUS_CHANGED',
    entityType: 'students',
    entityId: studentId,
    oldValue: { status: existing.status },
    newValue: { status },
    ip,
  });

  return updated!;
}

export async function getStudentProfile(auth: AuthenticatedUser, studentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const student = await getStudentOrThrow(studentId);

  const [enrollmentRows, guardianRows, documentRows] = await Promise.all([
    db
      .select({
        id: enrollments.id,
        sessionId: enrollments.sessionId,
        sessionName: academicSessions.name,
        isCurrentSession: academicSessions.isCurrent,
        classLevelId: enrollments.classLevelId,
        classLevelName: classLevels.name,
        classId: enrollments.classId,
        classArm: classes.arm,
        status: enrollments.status,
        startedAt: enrollments.startedAt,
        endedAt: enrollments.endedAt,
        endReason: enrollments.endReason,
      })
      .from(enrollments)
      .innerJoin(academicSessions, eq(enrollments.sessionId, academicSessions.id))
      .innerJoin(classLevels, eq(enrollments.classLevelId, classLevels.id))
      .leftJoin(classes, eq(enrollments.classId, classes.id))
      .where(eq(enrollments.studentId, studentId))
      .orderBy(desc(academicSessions.startDate)),
    db
      .select({
        parentId: parents.id,
        firstName: parents.firstName,
        lastName: parents.lastName,
        phone: parents.phone,
        email: parents.email,
        relationship: studentGuardians.relationship,
        isPrimary: studentGuardians.isPrimary,
        canReceiveResults: studentGuardians.canReceiveResults,
      })
      .from(studentGuardians)
      .innerJoin(parents, eq(studentGuardians.parentId, parents.id))
      .where(eq(studentGuardians.studentId, studentId)),
    db
      .select({
        id: studentDocuments.id,
        documentType: studentDocuments.documentType,
        title: studentDocuments.title,
        contentType: studentDocuments.contentType,
        sizeBytes: studentDocuments.sizeBytes,
        createdAt: studentDocuments.createdAt,
      })
      .from(studentDocuments)
      .where(eq(studentDocuments.studentId, studentId))
      .orderBy(desc(studentDocuments.createdAt)),
  ]);

  return { student, enrollments: enrollmentRows, guardians: guardianRows, documents: documentRows };
}

export async function getStudentEnrollments(auth: AuthenticatedUser, studentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getStudentOrThrow(studentId);

  return db
    .select({
      id: enrollments.id,
      sessionId: enrollments.sessionId,
      sessionName: academicSessions.name,
      classLevelId: enrollments.classLevelId,
      classLevelName: classLevels.name,
      classId: enrollments.classId,
      classArm: classes.arm,
      status: enrollments.status,
      startedAt: enrollments.startedAt,
      endedAt: enrollments.endedAt,
      endReason: enrollments.endReason,
    })
    .from(enrollments)
    .innerJoin(academicSessions, eq(enrollments.sessionId, academicSessions.id))
    .innerJoin(classLevels, eq(enrollments.classLevelId, classLevels.id))
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .where(eq(enrollments.studentId, studentId))
    .orderBy(desc(academicSessions.startDate));
}

export async function getStudentAcademicHistory(auth: AuthenticatedUser, studentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getStudentOrThrow(studentId);

  const [enrollmentRows, moves] = await Promise.all([
    db
      .select({
        enrollmentId: enrollments.id,
        sessionName: academicSessions.name,
        classLevelName: classLevels.name,
        status: enrollments.status,
        endReason: enrollments.endReason,
      })
      .from(enrollments)
      .innerJoin(academicSessions, eq(enrollments.sessionId, academicSessions.id))
      .innerJoin(classLevels, eq(enrollments.classLevelId, classLevels.id))
      .where(eq(enrollments.studentId, studentId))
      .orderBy(desc(academicSessions.startDate)),
    db
      .select({
        id: enrollmentClassHistory.id,
        enrollmentId: enrollmentClassHistory.enrollmentId,
        fromClassId: enrollmentClassHistory.fromClassId,
        toClassId: enrollmentClassHistory.toClassId,
        changedAt: enrollmentClassHistory.changedAt,
        reason: enrollmentClassHistory.reason,
      })
      .from(enrollmentClassHistory)
      .innerJoin(enrollments, eq(enrollmentClassHistory.enrollmentId, enrollments.id))
      .where(eq(enrollments.studentId, studentId))
      .orderBy(desc(enrollmentClassHistory.changedAt)),
  ]);

  return { enrollments: enrollmentRows, classMoves: moves };
}

export async function getStudentAttendance(auth: AuthenticatedUser, studentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getStudentOrThrow(studentId);

  const rows = await db
    .select({
      id: attendanceEntries.id,
      date: attendanceSessions.date,
      status: attendanceEntries.status,
      reason: attendanceEntries.reason,
      classLevelName: classLevels.name,
      arm: classes.arm,
    })
    .from(attendanceEntries)
    .innerJoin(attendanceSessions, eq(attendanceEntries.attendanceSessionId, attendanceSessions.id))
    .innerJoin(enrollments, eq(attendanceEntries.enrollmentId, enrollments.id))
    .innerJoin(classes, eq(attendanceSessions.classId, classes.id))
    .innerJoin(classLevels, eq(classes.levelId, classLevels.id))
    .where(eq(enrollments.studentId, studentId))
    .orderBy(desc(attendanceSessions.date))
    .limit(200);

  const summary = rows.reduce(
    (acc, r) => {
      acc.total += 1;
      acc[r.status] = (acc[r.status] ?? 0) + 1;
      return acc;
    },
    { total: 0, PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 } as Record<string, number>,
  );

  return { entries: rows, summary };
}

export async function getStudentResults(auth: AuthenticatedUser, studentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getStudentOrThrow(studentId);

  const rows = await db
    .select({
      sheetId: resultSheets.id,
      subjectName: subjects.name,
      termName: terms.name,
      sessionName: academicSessions.name,
      total: resultSummaries.total,
      grade: resultSummaries.grade,
      remark: resultSummaries.remark,
      subjectPosition: resultSummaries.subjectPosition,
    })
    .from(resultSummaries)
    .innerJoin(resultSheets, eq(resultSummaries.sheetId, resultSheets.id))
    .innerJoin(subjects, eq(resultSheets.subjectId, subjects.id))
    .innerJoin(terms, eq(resultSheets.termId, terms.id))
    .innerJoin(academicSessions, eq(terms.sessionId, academicSessions.id))
    .innerJoin(enrollments, eq(resultSummaries.enrollmentId, enrollments.id))
    .where(and(eq(enrollments.studentId, studentId), eq(resultSheets.status, 'PUBLISHED')))
    .orderBy(desc(academicSessions.startDate), terms.number, subjects.name);

  return rows;
}

export async function getStudentDocuments(auth: AuthenticatedUser, studentId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  await getStudentOrThrow(studentId);

  return db
    .select({
      id: studentDocuments.id,
      documentType: studentDocuments.documentType,
      title: studentDocuments.title,
      contentType: studentDocuments.contentType,
      sizeBytes: studentDocuments.sizeBytes,
      createdAt: studentDocuments.createdAt,
    })
    .from(studentDocuments)
    .where(eq(studentDocuments.studentId, studentId))
    .orderBy(desc(studentDocuments.createdAt));
}

export async function getStudentFinancialHistory(auth: AuthenticatedUser, studentId: string) {
  if (!auth.permissions.includes(PERMISSIONS.STUDENTS_FINANCES_READ_ALL)) {
    throw new ForbiddenError('You do not have permission to view this student\u2019s financial history.');
  }
  await getStudentOrThrow(studentId);
  return getFinancialSummaryForStudent(studentId);
}
