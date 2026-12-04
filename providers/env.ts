import { z } from 'zod';

const required = (name: string, value: string | undefined) => {
  const parsed = z
    .string()
    .min(1, `${name} is required`)
    .safeParse(value);

  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? `${name} is invalid`,
    );
  }

  return parsed.data;
};

const url = (name: string, value: string | undefined) => {
  const parsed = z
    .string()
    .url(`${name} must be a valid URL`)
    .safeParse(value);

  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? `${name} is invalid`,
    );
  }

  return parsed.data;
};

const email = (name: string, value: string | undefined) => {
  const parsed = z
    .string()
    .email(`${name} must be a valid email`)
    .safeParse(value);

  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? `${name} is invalid`,
    );
  }

  return parsed.data;
};

export function getR2Env() {
  return {
    accountId: required('R2_ACCOUNT_ID', process.env.R2_ACCOUNT_ID),
    accessKeyId: required(
      'R2_ACCESS_KEY_ID',
      process.env.R2_ACCESS_KEY_ID,
    ),
    secretAccessKey: required(
      'R2_SECRET_ACCESS_KEY',
      process.env.R2_SECRET_ACCESS_KEY,
    ),
    bucketName: required('R2_BUCKET_NAME', process.env.R2_BUCKET_NAME),
    endpoint: process.env.R2_ENDPOINT
      ? url('R2_ENDPOINT', process.env.R2_ENDPOINT)
      : undefined,
  };
}

export function getBrevoEnv() {
  return {
    apiKey: required('BREVO_API_KEY', process.env.BREVO_API_KEY),
    senderEmail: email(
      'BREVO_SENDER_EMAIL',
      process.env.BREVO_SENDER_EMAIL,
    ),
    senderName:
      process.env.BREVO_SENDER_NAME?.trim() || 'School Management',
  };
}

export function getPaystackEnv() {
  return {
    secretKey: required(
      'PAYSTACK_SECRET_KEY',
      process.env.PAYSTACK_SECRET_KEY,
    ),
  };
}

export function getRedisEnv() {
  return process.env.REDIS_URL
    ? { url: url('REDIS_URL', process.env.REDIS_URL) }
    : null;
}
