import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { setStudentStatusSchema } from '@/dtos/students/students.dto';
import { setStudentStatus } from '@/services/students/students.service';

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const { status } = await setStudentStatusSchema.parseAsync(await request.json());
    const student = await setStudentStatus(auth, context.params.id, status, getClientIp(request));
    return successResponse(student, { message: 'Student status updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
