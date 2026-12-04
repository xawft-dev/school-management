import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { setRolePermissionsSchema } from '@/dtos/roles/roles.dto';
import { setRolePermissions } from '@/services/roles/roles.service';

export async function PUT(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const dto = await setRolePermissionsSchema.parseAsync(await request.json());
    const result = await setRolePermissions(
      auth,
      context.params.id,
      dto.permissionCodes,
      getClientIp(request),
    );
    return successResponse(result, { message: 'Role permissions updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
