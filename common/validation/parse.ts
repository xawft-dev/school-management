import { z, ZodError, type ZodSchema } from 'zod';

import { ValidationError } from '../errors/api-error';

/** Parse and validate JSON body; throws ValidationError with field details. */
export async function parseJsonBody<T>(
  request: Request,
  schema: ZodSchema<T>,
): Promise<T> {
  let raw: unknown;

  try {
    raw = await request.json();
  } catch {
    throw new ValidationError({ body: 'Request body must be valid JSON' });
  }

  try {
    return schema.parse(raw);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ValidationError(
        error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      );
    }
    throw error;
  }
}

/** Validate route query params / path params. */
export function parseWith<T>(schema: ZodSchema<T>, value: unknown): T {
  try {
    return schema.parse(value);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ValidationError(
        error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      );
    }
    throw error;
  }
}

export const uuidSchema = (name = 'id') =>
  z
    .string({ required_error: `${name} is required` })
    .uuid(`${name} must be a valid UUID`);

export const koboAmount = z
  .number({ invalid_type_error: 'Amount must be a number' })
  .int('Amount must be a whole number of kobo')
  .positive('Amount must be greater than zero');

export const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format');

export const nullableDateString = dateString.nullish();

export const emailLower = z
  .string()
  .trim()
  .toLowerCase()
  .email('A valid email address is required');

export const phoneString = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{7,15}$/, 'Phone number must be 7-15 digits');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters');
