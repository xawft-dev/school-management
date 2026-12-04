import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { createRoleSchema } from '@/dtos/roles/roles.dto';
import { createRole, listRoles } from '@/services/roles/roles.service';

export async function GET(_request: NextRequest) {
  try {
    const auth = await requireAuth();
    const roles = await listRoles(auth);
    return successResponse(roles);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createRoleSchema.parseAsync(await request.json());
    const role = await createRole(auth, dto, getClientIp(request));
    return createdResponse(role, 'Role created');
  } catch (error) {
    return errorResponse(error);
  }
}
