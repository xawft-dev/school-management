import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { getStaffAssignments } from '@/services/staff/staff.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const assignments = await getStaffAssignments(auth, context.params.id);
    return successResponse(assignments);
  } catch (error) {
    return errorResponse(error);
  }
}
