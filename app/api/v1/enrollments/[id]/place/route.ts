import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { placeEnrollmentSchema } from '@/dtos/academics/academics.dto';
import { placeEnrollment } from '@/services/academics/enrollments.service';

type Ctx = { params: { id: string } };

export async function POST(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await placeEnrollmentSchema.parseAsync(await request.json());
    const result = await placeEnrollment(auth, context.params.id, dto, getClientIp(request));
    return successResponse(result, { message: 'Enrollment placed in class' });
  } catch (error) {
    return errorResponse(error);
  }
}
