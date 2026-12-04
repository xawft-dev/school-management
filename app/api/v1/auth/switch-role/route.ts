import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { parseJsonBody } from '@/common/validation/parse';
import { switchRoleSchema } from '@/dtos/auth/auth.dto';
import { switchActiveRole } from '@/services/auth/auth.service';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await parseJsonBody(request, switchRoleSchema);

    const result = await switchActiveRole(auth.userId, dto.roleId);

    return successResponse(result, { message: 'Active role changed' });
  } catch (error) {
    return errorResponse(error);
  }
}
