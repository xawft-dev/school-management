import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { listStaffTeachingAssignments } from '@/services/academics/subjects.service';

type Ctx = { params: { id: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    return successResponse(await listStaffTeachingAssignments(auth, context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}
