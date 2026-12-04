import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { createTermSchema } from '@/dtos/academics/academics.dto';
import { createTerm, listTerms } from '@/services/academics/academics.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const sessionId = request.nextUrl.searchParams.get('sessionId') ?? undefined;
    return successResponse(await listTerms(auth, { sessionId }));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createTermSchema.parseAsync(await request.json());
    const result = await createTerm(auth, dto, getClientIp(request));
    return createdResponse(result, 'Term created');
  } catch (error) {
    return errorResponse(error);
  }
}
