import { ValidationError } from '../errors/api-error';
import { paginationSchema, type PaginationInput } from '../validation/pagination';

export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]!.trim();
  return request.headers.get('x-real-ip');
}

export function getUserAgent(request: Request): string | null {
  return request.headers.get('user-agent');
}

export function getRouteParams<T extends Record<string, string>>(
  request: Request,
  keys: string[],
): T {
  // Route handlers receive params via context; this helper is used with the
  // extracted URL to keep handlers framework-light.
  const url = new URL(request.url);
  const parts = url.pathname.split('/').filter(Boolean);
  const out: Record<string, string> = {};

  for (const key of keys) {
    const idx = parts.indexOf(key);
    if (idx >= 0 && idx + 1 < parts.length) {
      out[key] = parts[idx + 1]!;
    }
  }

  return out as T;
}

export function requireParam(value: string | undefined, name: string): string {
  if (!value) {
    throw new ValidationError([{ path: name, message: `${name} is required` }]);
  }
  return value;
}

export type { PaginationInput };
export { paginationSchema };
