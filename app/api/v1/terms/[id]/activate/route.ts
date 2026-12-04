import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { activateTerm } from '@/services/academics/academics.service';

type Ctx = { params: { id: string } };

export async function POST(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const result = await activateTerm(auth, context.params.id, getClientIp(request));
    return successResponse(result, { message: 'Term activated' });
  } catch (error) {
    return errorResponse(error);
  }
}
