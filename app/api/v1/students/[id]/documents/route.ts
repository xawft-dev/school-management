import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { getStudentDocuments } from '@/services/students/students.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const documents = await getStudentDocuments(auth, context.params.id);
    return successResponse(documents);
  } catch (error) {
    return errorResponse(error);
  }
}
