import 'server-only';

import { and, asc, eq, sql } from 'drizzle-orm';

import type { AuthenticatedUser } from '@/common/auth/session';
import { assertPermission, PERMISSIONS } from '@/common/guards/permissions';
import { BadRequestError, ConflictError, NotFoundError } from '@/common/errors/api-error';
import { writeAudit } from '@/common/audit/audit';
import { db } from '@/db';
import { academicSessions, terms } from '@/db/schema';

/* ------------------------------------------------------------------ */
/* Academic sessions                                                   */
/* ------------------------------------------------------------------ */

export async function listSessions(auth: AuthenticatedUser) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  return db.select().from(academicSessions).orderBy(asc(academicSessions.name));
}

export async function getSession(auth: AuthenticatedUser, sessionId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const [session] = await db
    .select()
    .from(academicSessions)
    .where(eq(academicSessions.id, sessionId))
    .limit(1);
  if (!session) throw new NotFoundError('Academic session');
  return session;
}

export async function createSession(
  auth: AuthenticatedUser,
  input: { name: string; startDate?: string | null; endDate?: string | null; isCurrent?: boolean },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);

  if (input.startDate && input.endDate && input.endDate < input.startDate) {
    throw new BadRequestError('Session end date cannot be before its start date.');
  }

  const created = await db.transaction(async (tx) => {
    if (input.isCurrent) {
      // Partial unique index allows only one current session.
      await tx
        .update(academicSessions)
        .set({ isCurrent: false })
        .where(eq(academicSessions.isCurrent, true));
    }
    const [row] = await tx
      .insert(academicSessions)
      .values({
        name: input.name,
        startDate: input.startDate ?? null,
        endDate: input.endDate ?? null,
        isCurrent: input.isCurrent ?? false,
      })
      .returning();
    return row!;
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'ACADEMIC_SESSION_CREATED',
    entityType: 'academic_sessions',
    entityId: created.id,
    newValue: { name: created.name, isCurrent: created.isCurrent },
    ip,
  });

  return created;
}

export async function updateSession(
  auth: AuthenticatedUser,
  sessionId: string,
  input: { name?: string; startDate?: string | null; endDate?: string | null },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getSessionOrThrow(sessionId);

  const startDate = input.startDate === undefined ? existing.startDate : input.startDate;
  const endDate = input.endDate === undefined ? existing.endDate : input.endDate;
  if (startDate && endDate && endDate < startDate) {
    throw new BadRequestError('Session end date cannot be before its start date.');
  }

  const [updated] = await db
    .update(academicSessions)
    .set({
      name: input.name ?? existing.name,
      startDate,
      endDate,
    })
    .where(eq(academicSessions.id, sessionId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'ACADEMIC_SESSION_UPDATED',
    entityType: 'academic_sessions',
    entityId: sessionId,
    oldValue: { name: existing.name, startDate: existing.startDate, endDate: existing.endDate },
    newValue: { name: updated!.name, startDate: updated!.startDate, endDate: updated!.endDate },
    ip,
  });

  return updated!;
}

/** Activating a session un-activates every other session in one transaction. */
export async function activateSession(auth: AuthenticatedUser, sessionId: string, ip: string | null) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getSessionOrThrow(sessionId);

  const updated = await db.transaction(async (tx) => {
    await tx
      .update(academicSessions)
      .set({ isCurrent: false })
      .where(eq(academicSessions.isCurrent, true));
    const [row] = await tx
      .update(academicSessions)
      .set({ isCurrent: true })
      .where(eq(academicSessions.id, sessionId))
      .returning();
    return row!;
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'ACADEMIC_SESSION_ACTIVATED',
    entityType: 'academic_sessions',
    entityId: sessionId,
    oldValue: { isCurrent: existing.isCurrent },
    newValue: { isCurrent: true },
    ip,
  });

  return updated!;
}

export async function closeSession(auth: AuthenticatedUser, sessionId: string, ip: string | null) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getSessionOrThrow(sessionId);

  if (existing.isCurrent) {
    const openTerms = await db
      .select({ id: terms.id })
      .from(terms)
      .where(and(eq(terms.sessionId, sessionId), sql`${terms.status} <> 'CLOSED'`));
    if (openTerms.length > 0) {
      throw new ConflictError('Close all terms in this session before closing the session.');
    }
  }

  const [updated] = await db
    .update(academicSessions)
    .set({ isCurrent: false })
    .where(eq(academicSessions.id, sessionId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'ACADEMIC_SESSION_CLOSED',
    entityType: 'academic_sessions',
    entityId: sessionId,
    oldValue: { isCurrent: existing.isCurrent },
    newValue: { isCurrent: false },
    ip,
  });

  return updated!;
}

export async function getSessionOrThrow(sessionId: string) {
  const [session] = await db
    .select()
    .from(academicSessions)
    .where(eq(academicSessions.id, sessionId))
    .limit(1);
  if (!session) throw new NotFoundError('Academic session');
  return session;
}

export async function getCurrentSession() {
  const [session] = await db
    .select()
    .from(academicSessions)
    .where(eq(academicSessions.isCurrent, true))
    .limit(1);
  return session ?? null;
}

/* ------------------------------------------------------------------ */
/* Terms                                                               */
/* ------------------------------------------------------------------ */

export async function listTerms(auth: AuthenticatedUser, query: { sessionId?: string }) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  const rows = query.sessionId
    ? await db.select().from(terms).where(eq(terms.sessionId, query.sessionId)).orderBy(asc(terms.number))
    : await db.select().from(terms).orderBy(asc(terms.startDate), asc(terms.number));
  return rows;
}

export async function getTermOrThrow(termId: string) {
  const [term] = await db.select().from(terms).where(eq(terms.id, termId)).limit(1);
  if (!term) throw new NotFoundError('Term');
  return term;
}

export async function getTerm(auth: AuthenticatedUser, termId: string) {
  assertPermission(auth, PERMISSIONS.STUDENTS_READ);
  return getTermOrThrow(termId);
}

export async function createTerm(
  auth: AuthenticatedUser,
  input: {
    sessionId: string;
    number: number;
    name: string;
    startDate?: string | null;
    endDate?: string | null;
    nextTermBegins?: string | null;
  },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  await getSessionOrThrow(input.sessionId);

  if (input.startDate && input.endDate && input.endDate < input.startDate) {
    throw new BadRequestError('Term end date cannot be before its start date.');
  }

  const [existing] = await db
    .select({ id: terms.id })
    .from(terms)
    .where(and(eq(terms.sessionId, input.sessionId), eq(terms.number, input.number)))
    .limit(1);
  if (existing) {
    throw new ConflictError(`Term ${input.number} already exists in this session.`);
  }

  const [created] = await db
    .insert(terms)
    .values({
      sessionId: input.sessionId,
      number: input.number,
      name: input.name,
      startDate: input.startDate ?? null,
      endDate: input.endDate ?? null,
      nextTermBegins: input.nextTermBegins ?? null,
    })
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'TERM_CREATED',
    entityType: 'terms',
    entityId: created!.id,
    newValue: { sessionId: input.sessionId, number: input.number, name: input.name },
    ip,
  });

  return created!;
}

export async function updateTerm(
  auth: AuthenticatedUser,
  termId: string,
  input: {
    name?: string;
    startDate?: string | null;
    endDate?: string | null;
    nextTermBegins?: string | null;
  },
  ip: string | null,
) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getTermOrThrow(termId);

  const startDate = input.startDate === undefined ? existing.startDate : input.startDate;
  const endDate = input.endDate === undefined ? existing.endDate : input.endDate;
  if (startDate && endDate && endDate < startDate) {
    throw new BadRequestError('Term end date cannot be before its start date.');
  }

  const [updated] = await db
    .update(terms)
    .set({
      name: input.name ?? existing.name,
      startDate,
      endDate,
      nextTermBegins:
        input.nextTermBegins === undefined ? existing.nextTermBegins : input.nextTermBegins,
    })
    .where(eq(terms.id, termId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'TERM_UPDATED',
    entityType: 'terms',
    entityId: termId,
    oldValue: { name: existing.name },
    newValue: { name: updated!.name },
    ip,
  });

  return updated!;
}

/** One CURRENT term school-wide (partial unique index enforces this in SQL). */
export async function activateTerm(auth: AuthenticatedUser, termId: string, ip: string | null) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getTermOrThrow(termId);

  const updated = await db.transaction(async (tx) => {
    await tx.update(terms).set({ status: 'CLOSED' }).where(eq(terms.status, 'CURRENT'));
    const [row] = await tx.update(terms).set({ status: 'CURRENT' }).where(eq(terms.id, termId)).returning();
    return row!;
  });

  await writeAudit({
    actorId: auth.userId,
    action: 'TERM_ACTIVATED',
    entityType: 'terms',
    entityId: termId,
    oldValue: { status: existing.status },
    newValue: { status: 'CURRENT' },
    ip,
  });

  return updated!;
}

export async function closeTerm(auth: AuthenticatedUser, termId: string, ip: string | null) {
  assertPermission(auth, PERMISSIONS.ACADEMICS_MANAGE);
  const existing = await getTermOrThrow(termId);

  if (existing.status === 'CLOSED') {
    throw new ConflictError('This term is already closed.');
  }

  const [updated] = await db
    .update(terms)
    .set({ status: 'CLOSED', closedAt: new Date() })
    .where(eq(terms.id, termId))
    .returning();

  await writeAudit({
    actorId: auth.userId,
    action: 'TERM_CLOSED',
    entityType: 'terms',
    entityId: termId,
    oldValue: { status: existing.status },
    newValue: { status: 'CLOSED' },
    ip,
  });

  return updated!;
}

export async function getCurrentTerm() {
  const [term] = await db.select().from(terms).where(eq(terms.status, 'CURRENT')).limit(1);
  return term ?? null;
}
