import 'server-only';

import { db } from '@/db';
import { auditLog } from '@/db/schema';

export interface AuditInput {
  actorId: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  oldValue?: unknown;
  newValue?: unknown;
  ip?: string | null;
}

const SECRET_KEYS = /password|token|secret|authorization|cookie|otp/i;

/** Strips anything secret-shaped before writing to the append-only audit log. */
function sanitize(value: unknown): unknown {
  if (value === null || value === undefined) return value;

  if (Array.isArray(value)) {
    return value.map(sanitize);
  }

  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SECRET_KEYS.test(key)) {
        out[key] = '[REDACTED]';
      } else {
        out[key] = sanitize(val);
      }
    }
    return out;
  }

  return value;
}

/** Audit logging must never break the caller's workflow; failures are logged, not thrown. */
export async function writeAudit(input: AuditInput): Promise<void> {
  try {
    await db.insert(auditLog).values({
      actorId: input.actorId,
      action: input.action,
      entityType: input.entityType ?? null,
      entityId: input.entityId ?? null,
      oldValue: input.oldValue === undefined ? null : sanitize(input.oldValue),
      newValue: input.newValue === undefined ? null : sanitize(input.newValue),
      ip: input.ip ?? null,
    });
  } catch (error) {
    console.error('[audit] failed to write audit entry:', error);
  }
}
