import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { z } from 'zod';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { dateString } from '@/common/validation/parse';
import { closeClassTeacherAssignment } from '@/services/academics/classes.service';

type Ctx = { params: { id: string; assignmentId: string } };

const closeAssignmentSchema = z.object({ endDate: dateString });

/** Close (end) a class-teacher assignment; records are kept for history. */
export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await closeAssignmentSchema.parseAsync(await request.json());
    const result = await closeClassTeacherAssignment(
      auth,
      context.params.assignmentId,
      dto,
      getClientIp(request),
    );
    return successResponse(result, { message: 'Class teacher assignment closed' });
  } catch (error) {
    return errorResponse(error);
  }
}
