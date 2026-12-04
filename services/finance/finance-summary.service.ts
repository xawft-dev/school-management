import 'server-only';

import { db } from '@/db';
import {
  academicSessions,
  classLevels,
  enrollments,
  invoices,
  invoiceLines,
  paymentAllocations,
  payments,
  paymentReversalAllocations,
  paymentReversals,
  students,
  terms,
} from '@/db/schema';
import { asc, eq, inArray, sql } from 'drizzle-orm';

/**
 * Aggregates a student's financial position across ALL enrollments, sessions,
 * invoices, payments and reversals. Never cached; always computed from the
 * database inside the caller's request.
 */
export async function getFinancialSummaryForStudent(studentId: string) {
  const invoiceRows = await db
    .select({
      invoiceId: invoices.id,
      invoiceNo: invoices.invoiceNo,
      termId: invoices.termId,
      termName: terms.name,
      sessionName: academicSessions.name,
      classLevelName: classLevels.name,
      status: invoices.status,
      dueDate: invoices.dueDate,
      generatedAt: invoices.generatedAt,
      charged: sql<number>`COALESCE(SUM(${invoiceLines.amountKobo}), 0)`.mapWith(Number),
    })
    .from(invoices)
    .innerJoin(enrollments, eq(invoices.enrollmentId, enrollments.id))
    .innerJoin(terms, eq(invoices.termId, terms.id))
    .innerJoin(academicSessions, eq(terms.sessionId, academicSessions.id))
    .innerJoin(classLevels, eq(enrollments.classLevelId, classLevels.id))
    .leftJoin(invoiceLines, eq(invoiceLines.invoiceId, invoices.id))
    .where(eq(enrollments.studentId, studentId))
    .groupBy(
      invoices.id,
      invoices.invoiceNo,
      invoices.termId,
      terms.name,
      academicSessions.name,
      classLevels.name,
      invoices.status,
      invoices.dueDate,
      invoices.generatedAt,
    )
    .orderBy(asc(invoices.generatedAt));

  const invoiceIds = invoiceRows.map((r) => r.invoiceId);

  const allocatedRows = invoiceIds.length
    ? await db
        .select({
          invoiceId: paymentAllocations.invoiceId,
          allocated: sql<number>`COALESCE(SUM(${paymentAllocations.amountKobo}), 0)`.mapWith(Number),
          reversed: sql<number>`COALESCE(SUM(CASE WHEN ${paymentReversals.status} = 'COMPLETED' THEN ${paymentReversalAllocations.amountKobo} ELSE 0 END), 0)`.mapWith(Number),
        })
        .from(paymentAllocations)
        .leftJoin(paymentReversalAllocations, eq(paymentReversalAllocations.paymentAllocationId, paymentAllocations.id))
        .leftJoin(paymentReversals, eq(paymentReversals.id, paymentReversalAllocations.reversalId))
        .where(inArray(paymentAllocations.invoiceId, invoiceIds))
        .groupBy(paymentAllocations.invoiceId)
    : [];

  const allocatedByInvoice = new Map(
    allocatedRows.map((r) => [r.invoiceId, r.allocated - r.reversed]),
  );

  const paymentRows = invoiceIds.length
    ? await db
        .selectDistinctOn([payments.id], {
          id: payments.id,
          reference: payments.reference,
          method: payments.method,
          status: payments.status,
          amountKobo: payments.amountKobo,
          paidAt: payments.paidAt,
          invoiceId: paymentAllocations.invoiceId,
        })
        .from(paymentAllocations)
        .innerJoin(payments, eq(paymentAllocations.paymentId, payments.id))
        .where(inArray(paymentAllocations.invoiceId, invoiceIds))
        .orderBy(payments.id)
    : [];

  let totalCharged = 0;
  let totalPaid = 0;

  const invoiceItems = invoiceRows.map((row) => {
    const allocated = allocatedByInvoice.get(row.invoiceId) ?? 0;
    const balance = row.charged - allocated;
    totalCharged += row.charged;
    totalPaid += allocated;
    return { ...row, allocated, balance };
  });

  return {
    studentId,
    invoices: invoiceItems,
    payments: paymentRows,
    totals: {
      chargedKobo: totalCharged,
      paidKobo: totalPaid,
      outstandingKobo: totalCharged - totalPaid,
    },
  };
}

export async function getStudentIdForAuthUser(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ id: students.id })
    .from(students)
    .where(eq(students.userId, userId))
    .limit(1);
  return row?.id ?? null;
}
