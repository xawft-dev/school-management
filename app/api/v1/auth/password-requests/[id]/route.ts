import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { ForbiddenError } from '@/common/errors/api-error';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { parseJsonBody } from '@/common/validation/parse';
import { handlePasswordRequestSchema } from '@/dtos/auth/auth.dto';
import { handlePasswordRequest } from '@/services/auth/auth.service';

export async function POST(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();

    if (!auth.permissions.includes('roles.manage') && auth.highestRank < 70) {
      throw new ForbiddenError('Only authorized administrators can handle password requests.');
    }

    const dto = await parseJsonBody(request, handlePasswordRequestSchema);
    const result = await handlePasswordRequest(
      auth.userId,
      context.params.id,
      dto,
      getClientIp(request),
    );

    return successResponse(result, { message: 'Request handled' });
  } catch (error) {
    return errorResponse(error);
  }
}
