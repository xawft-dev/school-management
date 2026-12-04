import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateRoleSchema } from '@/dtos/roles/roles.dto';
import { deleteRole, getRole, updateRole } from '@/services/roles/roles.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const role = await getRole(auth, context.params.id);
    return successResponse(role);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const dto = await updateRoleSchema.parseAsync(await request.json());
    const role = await updateRole(auth, context.params.id, dto, getClientIp(request));
    return successResponse(role, { message: 'Role updated' });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    await deleteRole(auth, context.params.id, getClientIp(request));
    return successResponse({ deleted: true }, { message: 'Role deleted' });
  } catch (error) {
    return errorResponse(error);
  }
}
