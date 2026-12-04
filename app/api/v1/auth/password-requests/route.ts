import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { ForbiddenError } from '@/common/errors/api-error';
import { errorResponse, successResponse } from '@/common/http/responses';
import { listPasswordRequests } from '@/services/auth/auth.service';

const ROLE_MANAGEMENT_PERMISSION = 'roles.manage';

export async function GET() {
  try {
    const auth = await requireAuth();

    if (
      !auth.permissions.includes(ROLE_MANAGEMENT_PERMISSION) &&
      auth.highestRank < 70
    ) {
      throw new ForbiddenError('Only authorized administrators can review password requests.');
    }

    const requests = await listPasswordRequests(auth.userId);
    return successResponse(requests);
  } catch (error) {
    return errorResponse(error);
  }
}
