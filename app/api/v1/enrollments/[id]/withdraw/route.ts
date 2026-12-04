import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { withdrawEnrollmentSchema } from '@/dtos/academics/academics.dto';
import { withdrawEnrollment } from '@/services/academics/enrollments.service';

type Ctx = { params: { id: string } };

export async function POST(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await withdrawEnrollmentSchema.parseAsync(await request.json());
    const result = await withdrawEnrollment(auth, context.params.id, dto, getClientIp(request));
    return successResponse(result, { message: 'Enrollment withdrawn' });
  } catch (error) {
    return errorResponse(error);
  }
}
