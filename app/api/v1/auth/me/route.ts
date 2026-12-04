import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { me } from '@/services/auth/auth.service';

export async function GET() {
  try {
    const auth = await requireAuth();
    const result = await me(auth.userId);

    return successResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
