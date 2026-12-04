import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { parsePagination } from '@/common/validation/pagination';
import { createClassSchema } from '@/dtos/academics/academics.dto';
import { createClass, listClasses } from '@/services/academics/classes.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    parsePagination(request.nextUrl.searchParams);
    const sessionId = request.nextUrl.searchParams.get('sessionId') ?? undefined;
    const levelId = request.nextUrl.searchParams.get('levelId') ?? undefined;
    return successResponse(await listClasses(auth, { sessionId, levelId }));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createClassSchema.parseAsync(await request.json());
    const result = await createClass(auth, dto, getClientIp(request));
    return createdResponse(result, 'Class created');
  } catch (error) {
    return errorResponse(error);
  }
}
