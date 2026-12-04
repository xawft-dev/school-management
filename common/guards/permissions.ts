import 'server-only';

import { db } from '@/db';
import { roles, userRoles } from '@/db/schema';
import { and, eq, inArray } from 'drizzle-orm';

import type { AuthenticatedUser } from '../auth/session';
import { ForbiddenError } from '../errors/api-error';

export const PERMISSIONS = {
  ROLES_MANAGE: 'roles.manage',
  USERS_READ: 'users.read',
  USERS_MANAGE: 'users.manage',
  STAFF_READ: 'staff.read',
  STAFF_MANAGE: 'staff.manage',
  STUDENTS_READ: 'students.read',
  STUDENTS_MANAGE: 'students.manage',
  STUDENTS_FINANCES_READ_ALL: 'students.finances.read_all',
  STUDENTS_FINANCES_READ_ASSIGNED: 'students.finances.read_assigned_class',
  ACADEMICS_MANAGE: 'academics.manage',
  ENROLLMENTS_MANAGE: 'enrollments.manage',
  ATTENDANCE_MANAGE: 'attendance.manage',
  RESULTS_ENTRY: 'results.entry',
  RESULTS_SUBMIT: 'results.submit',
  RESULTS_APPROVE: 'results.approve',
  RESULTS_UNLOCK: 'results.unlock',
  FEES_MANAGE: 'fee_structures.manage',
  PAYMENTS_MANAGE: 'payments.manage',
  PAYMENTS_VERIFY_TRANSFER: 'payments.verify_bank_transfer',
  PAYMENTS_SETTINGS_MANAGE: 'school_settings.payment_details.manage',
  INVOICES_GENERATE: 'invoices.generate',
  EXPENSES_MANAGE: 'expenses.manage',
  EXPENSES_APPROVE: 'expenses.approve',
  COMMUNICATIONS_MANAGE: 'communications.manage',
  CALENDAR_MANAGE: 'calendar.manage',
  SCHOOL_SETTINGS_MANAGE: 'school_settings.manage',
  JOBS_MANAGE: 'jobs.manage',
  DOCUMENTS_MANAGE: 'documents.manage',
  REPORTS_READ: 'reports.read',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export function hasPermission(
  auth: AuthenticatedUser,
  code: string | string[],
  options?: { requireAll?: boolean },
): boolean {
  const codes = Array.isArray(code) ? code : [code];
  if (codes.length === 0) return true;

  return options?.requireAll
    ? codes.every((c) => auth.permissions.includes(c))
    : codes.some((c) => auth.permissions.includes(c));
}

export function assertPermission(
  auth: AuthenticatedUser,
  code: string | string[],
  options?: { requireAll?: boolean },
): void {
  if (!hasPermission(auth, code, options)) {
    throw new ForbiddenError(
      'You do not have the required permission for this action.',
    );
  }
}

/**
 * Role-rank rule from the schema: acting on another account needs the
 * permission AND a highest-role rank strictly greater than the target's.
 */
export function assertHigherRank(auth: AuthenticatedUser, targetHighestRank: number) {
  if (auth.highestRank <= targetHighestRank) {
    throw new ForbiddenError(
      'You can only perform this action on accounts with a lower role rank than yours.',
    );
  }
}

export async function getTargetUserRank(userId: string): Promise<number> {
  const rows = await db
    .select({ rank: roles.rank })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, userId));

  return rows.reduce((max, r) => Math.max(max, r.rank), 0);
}

export async function assertCanActOnUser(auth: AuthenticatedUser, targetUserId: string) {
  const targetRank = await getTargetUserRank(targetUserId);
  assertHigherRank(auth, targetRank);
}
