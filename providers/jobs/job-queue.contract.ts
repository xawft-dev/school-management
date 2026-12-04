/** Durable job persistence contract. Implemented with Drizzle over the jobs table. */

export type QueueJobStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';

export interface EnqueueJobInput {
  type: string;
  payload: Record<string, unknown>;
  runAt?: Date;
  createdBy?: string;
  idempotencyKey: string;
  maxAttempts?: number;
}

export interface ClaimedJob {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  attempts: number;
  maxAttempts: number;
}

export interface DurableJobStore {
  enqueue(
    input: EnqueueJobInput,
  ): Promise<{ id: string; deduplicated: boolean }>;

  claim(workerId: string, leaseSeconds: number): Promise<ClaimedJob | null>;

  complete(
    jobId: string,
    workerId: string,
    result?: Record<string, unknown>,
  ): Promise<void>;

  retryOrFail(
    jobId: string,
    workerId: string,
    error: string,
    retryAt: Date,
  ): Promise<void>;
}

/** The store implementation must use a DB transaction + FOR UPDATE SKIP LOCKED. */
export class PostgresJobQueueProvider {
  constructor(private readonly store: DurableJobStore) {}

  enqueue(input: EnqueueJobInput) {
    return this.store.enqueue(input);
  }

  claim(workerId: string, leaseSeconds = 60) {
    if (!workerId.trim()) {
      throw new Error('workerId is required');
    }

    if (!Number.isInteger(leaseSeconds) || leaseSeconds < 5) {
      throw new Error('leaseSeconds must be an integer >= 5');
    }

    return this.store.claim(workerId, leaseSeconds);
  }

  complete(
    jobId: string,
    workerId: string,
    result?: Record<string, unknown>,
  ) {
    return this.store.complete(jobId, workerId, result);
  }

  retryOrFail(
    jobId: string,
    workerId: string,
    error: string,
    retryAt: Date,
  ) {
    return this.store.retryOrFail(jobId, workerId, error, retryAt);
  }
}
