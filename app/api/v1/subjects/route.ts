import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { createSubjectSchema, listSubjectsQuerySchema } from '@/dtos/academics/academics.dto';
import { createSubject, listSubjects } from '@/services/academics/subjects.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const query = listSubjectsQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    return successResponse(await listSubjects(auth, query));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createSubjectSchema.parseAsync(await request.json());
    const result = await createSubject(auth, dto, getClientIp(request));
    return createdResponse(result, 'Subject created');
  } catch (error) {
    return errorResponse(error);
  }
}
