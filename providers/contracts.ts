export type ProviderResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ProviderError };

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly retryable = false,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'ProviderError';
  }
}

export interface StorageProvider {
  upload(input: {
    key: string;
    body: Uint8Array;
    contentType: string;
    cacheControl?: string;
  }): Promise<void>;

  delete(key: string): Promise<void>;

  createSignedDownloadUrl(
    key: string,
    expiresInSeconds?: number,
  ): Promise<string>;
}

export interface EmailProvider {
  sendTemplate(input: {
    to: string;
    templateId: number;
    params: Record<string, unknown>;
    tags?: string[];
    idempotencyKey?: string;
  }): Promise<{ messageId: string }>;
}

export interface PaymentProvider {
  initialize(input: {
    email: string;
    amountKobo: number;
    reference: string;
    callbackUrl: string;
    metadata?: Record<string, unknown>;
  }): Promise<{
    authorizationUrl: string;
    accessCode: string;
    reference: string;
  }>;

  verify(reference: string): Promise<{
    reference: string;
    amountKobo: number;
    currency: string;
    status: string;
    paidAt: string | null;
    channel: string | null;
    gatewayTransactionId: string | null;
  }>;
}
