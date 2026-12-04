import 'server-only';

import { db } from '@/db';
import { counters } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

/**
 * Atomically increments a named counter and returns the new value.
 * Called inside the caller's transaction where possible so the number
 * allocation commits or rolls back together with the business record.
 */
export async function nextCounterValue(key: string): Promise<number> {
  const [row] = await db
    .insert(counters)
    .values({ key, value: 1 })
    .onConflictDoUpdate({
      target: counters.key,
      set: { value: sql`${counters.value} + 1` },
    })
    .returning();

  return row!.value;
}

export async function nextCounterValues(keys: string[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const key of keys) {
    out[key] = await nextCounterValue(key);
  }
  return out;
}

export async function peekCounterValue(key: string): Promise<number> {
  const [row] = await db
    .select({ value: counters.value })
    .from(counters)
    .where(eq(counters.key, key))
    .limit(1);
  return row?.value ?? 0;
}
