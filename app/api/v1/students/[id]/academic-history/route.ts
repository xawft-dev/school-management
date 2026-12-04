import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { getStudentAcademicHistory } from '@/services/students/students.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const history = await getStudentAcademicHistory(auth, context.params.id);
    return successResponse(history);
  } catch (error) {
    return errorResponse(error);
  }
}
