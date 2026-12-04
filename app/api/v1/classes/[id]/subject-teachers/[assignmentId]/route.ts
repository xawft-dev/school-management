import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { closeSubjectTeacherSchema } from '@/dtos/academics/academics.dto';
import { closeSubjectTeacherAssignment } from '@/services/academics/subjects.service';

type Ctx = { params: { classId: string; assignmentId: string } };

/** Close (end) a subject-teacher assignment; never deleted, history is kept. */
export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await closeSubjectTeacherSchema.parseAsync(await request.json());
    const result = await closeSubjectTeacherAssignment(
      auth,
      context.params.assignmentId,
      dto,
      getClientIp(request),
    );
    return successResponse(result, { message: 'Subject teacher assignment closed' });
  } catch (error) {
    return errorResponse(error);
  }
}
