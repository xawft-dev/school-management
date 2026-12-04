import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { setUserRolesSchema } from '@/dtos/users/users.dto';
import { getUserRoles, setUserRoles } from '@/services/roles/roles.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const result = await getUserRoles(auth, context.params.id);
    return successResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const dto = await setUserRolesSchema.parseAsync(await request.json());
    const result = await setUserRoles(auth, context.params.id, dto.roleIds, getClientIp(request));
    return successResponse(result, { message: 'User roles updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
