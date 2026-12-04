import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { getStaffProfile } from '@/services/staff/staff.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const profile = await getStaffProfile(auth, context.params.id);
    return successResponse(profile);
  } catch (error) {
    return errorResponse(error);
  }
}
