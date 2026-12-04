import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { changeEnrollmentClassSchema } from '@/dtos/academics/academics.dto';
import { changeEnrollmentClass } from '@/services/academics/enrollments.service';

type Ctx = { params: { id: string } };

/** Move a student between class arms inside the same session; history is kept. */
export async function POST(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await changeEnrollmentClassSchema.parseAsync(await request.json());
    const result = await changeEnrollmentClass(auth, context.params.id, dto, getClientIp(request));
    return successResponse(result, { message: 'Enrollment moved to new class' });
  } catch (error) {
    return errorResponse(error);
  }
}
