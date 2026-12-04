import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { listPermissions } from '@/services/roles/roles.service';

export async function GET(_request: NextRequest) {
  try {
    const auth = await requireAuth();
    const rows = await listPermissions(auth);
    return successResponse(rows);
  } catch (error) {
    return errorResponse(error);
  }
}
