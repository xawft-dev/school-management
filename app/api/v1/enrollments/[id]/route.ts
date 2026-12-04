import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { getEnrollment, listEnrollmentSubjects, setEnrollmentSubjects } from '@/services/academics/enrollments.service';
import { setEnrollmentSubjectsSchema } from '@/dtos/academics/academics.dto';

type Ctx = { params: { id: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    return successResponse(await getEnrollment(auth, context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

/** Subject registration for this enrollment (once per session, not per term). */
export async function PUT(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await setEnrollmentSubjectsSchema.parseAsync(await request.json());
    const result = await setEnrollmentSubjects(auth, context.params.id, dto.subjectIds, getClientIp(request));
    return successResponse(result, { message: 'Enrollment subjects updated' });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    return successResponse(await listEnrollmentSubjects(auth, context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}
