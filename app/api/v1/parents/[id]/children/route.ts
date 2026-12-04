import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { listParentChildren } from '@/services/parents/parents.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const children = await listParentChildren(auth, context.params.id);
    return successResponse(children);
  } catch (error) {
    return errorResponse(error);
  }
}
