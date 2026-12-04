import type { EmailProvider } from '../contracts';
import { ProviderError } from '../contracts';
import { getBrevoEnv } from '../env';

export class BrevoEmailProvider implements EmailProvider {
  async sendTemplate(input: {
    to: string;
    templateId: number;
    params: Record<string, unknown>;
    tags?: string[];
    idempotencyKey?: string;
  }): Promise<{ messageId: string }> {
    const env = getBrevoEnv();

    const response = await fetch(
      'https://api.brevo.com/v3/smtp/email',
      {
        method: 'POST',
        headers: {
          'api-key': env.apiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender: {
            email: env.senderEmail,
            name: env.senderName,
          },
          to: [{ email: input.to }],
          templateId: input.templateId,
          params: input.params,
          ...(input.tags?.length ? { tags: input.tags } : {}),
        }),
      },
    );

    const payload = (await response.json().catch(() => ({}))) as {
      messageId?: string;
      message?: string;
      code?: string;
    };

    if (!response.ok) {
      throw new ProviderError(
        payload.message ??
          `Brevo request failed (${response.status})`,
        payload.code ?? 'BREVO_SEND_FAILED',
        response.status >= 500 || response.status === 429,
      );
    }

    if (!payload.messageId) {
      throw new ProviderError(
        'Brevo accepted request without returning a message ID',
        'BREVO_MISSING_MESSAGE_ID',
        true,
      );
    }

    return { messageId: payload.messageId };
  }
}
