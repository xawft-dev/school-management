import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { createSessionSchema } from '@/dtos/academics/academics.dto';
import {
  createSession,
  getCurrentSession,
  listSessions,
} from '@/services/academics/academics.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const includeCurrentOnly = request.nextUrl.searchParams.get('current') === 'true';
    if (includeCurrentOnly) {
      return successResponse(await getCurrentSession());
    }
    return successResponse(await listSessions(auth));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createSessionSchema.parseAsync(await request.json());
    const result = await createSession(auth, dto, getClientIp(request));
    return createdResponse(result, 'Academic session created');
  } catch (error) {
    return errorResponse(error);
  }
}
