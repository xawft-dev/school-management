import { NextResponse } from 'next/server';

import { ApiError } from '../errors/api-error';

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export function successResponse<T>(
  data: T,
  options?: { message?: string; meta?: ApiMeta | null; status?: number },
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      message: options?.message ?? 'Operation completed successfully',
      data,
      meta: options?.meta ?? null,
    },
    { status: options?.status ?? 200 },
  );
}

export function createdResponse<T>(
  data: T,
  message = 'Resource created successfully',
): NextResponse {
  return successResponse(data, { message, status: 201 });
}

/** Converts any thrown error into the shared error envelope without leaking internals. */
export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        error: { code: error.code, details: error.details ?? null },
      },
      { status: error.status },
    );
  }

  console.error('[api] unhandled error:', error);

  return NextResponse.json(
    {
      success: false,
      message: 'An unexpected error occurred',
      error: { code: 'INTERNAL_ERROR', details: null },
    },
    { status: 500 },
  );
}
