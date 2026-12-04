import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateStudentSchema } from '@/dtos/students/students.dto';
import { getStudent, updateStudent } from '@/services/students/students.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const student = await getStudent(auth, context.params.id);
    return successResponse(student);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const dto = await updateStudentSchema.parseAsync(await request.json());
    const student = await updateStudent(auth, context.params.id, dto, getClientIp(request));
    return successResponse(student, { message: 'Student updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
