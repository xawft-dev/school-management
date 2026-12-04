import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { removeUserRole } from '@/services/roles/roles.service';

export async function DELETE(
  _request: NextRequest,
  context: { params: { id: string; roleId: string } },
) {
  try {
    const auth = await requireAuth();
    const result = await removeUserRole(
      auth,
      context.params.id,
      context.params.roleId,
      getClientIp(_request),
    );
    return successResponse(result, { message: 'Role removed from user' });
  } catch (error) {
    return errorResponse(error);
  }
}
