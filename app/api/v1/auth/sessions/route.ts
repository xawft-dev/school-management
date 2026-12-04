import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { listSessions } from '@/services/auth/auth.service';

export async function GET() {
  try {
    const auth = await requireAuth();
    const sessions = await listSessions(auth.userId);

    return successResponse(sessions);
  } catch (error) {
    return errorResponse(error);
  }
}
