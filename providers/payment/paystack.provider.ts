import { createHmac, timingSafeEqual } from 'node:crypto';

import type { PaymentProvider } from '../contracts';
import { ProviderError } from '../contracts';
import { getPaystackEnv } from '../env';

const API = 'https://api.paystack.co';

async function paystackRequest<T>(
  path: string,
  body?: unknown,
): Promise<T> {
  const { secretKey } = getPaystackEnv();

  const response = await fetch(`${API}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  const result = (await response.json().catch(() => ({}))) as {
    status?: boolean;
    message?: string;
    data?: T;
  };

  if (!response.ok || result.status !== true || result.data === undefined) {
    throw new ProviderError(
      result.message ?? `Paystack request failed (${response.status})`,
      'PAYSTACK_REQUEST_FAILED',
      response.status >= 500 || response.status === 429,
    );
  }

  return result.data;
}

export class PaystackProvider implements PaymentProvider {
  verifyWebhookSignature(
    rawBody: string | Uint8Array,
    signature: string | null | undefined,
  ): boolean {
    if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) {
      return false;
    }

    const { secretKey } = getPaystackEnv();

    const expected = createHmac('sha512', secretKey)
      .update(rawBody)
      .digest();

    const supplied = Buffer.from(signature, 'hex');

    return (
      supplied.length === expected.length &&
      timingSafeEqual(supplied, expected)
    );
  }

  async initialize(input: {
    email: string;
    amountKobo: number;
    reference: string;
    callbackUrl: string;
    metadata?: Record<string, unknown>;
  }) {
    if (!Number.isSafeInteger(input.amountKobo) || input.amountKobo <= 0) {
      throw new Error('Payment amount must be a positive whole number of kobo');
    }

    const data = await paystackRequest<{
      authorization_url: string;
      access_code: string;
      reference: string;
    }>('/transaction/initialize', {
      email: input.email,
      amount: input.amountKobo,
      reference: input.reference,
      callback_url: input.callbackUrl,
      currency: 'NGN',
      metadata: input.metadata,
    });

    return {
      authorizationUrl: data.authorization_url,
      accessCode: data.access_code,
      reference: data.reference,
    };
  }

  async verify(reference: string) {
    if (!reference.trim()) {
      throw new Error('Transaction reference is required');
    }

    const data = await paystackRequest<{
      reference: string;
      amount: number;
      currency: string;
      status: string;
      paid_at: string | null;
      channel: string | null;
      id: number | string;
    }>(`/transaction/verify/${encodeURIComponent(reference)}`);

    return {
      reference: data.reference,
      amountKobo: data.amount,
      currency: data.currency,
      status: data.status,
      paidAt: data.paid_at,
      channel: data.channel,
      gatewayTransactionId: String(data.id),
    };
  }
}
