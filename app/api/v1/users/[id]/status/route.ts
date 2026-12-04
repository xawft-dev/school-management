import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { setUserStatusSchema } from '@/dtos/users/users.dto';
import { setUserStatus } from '@/services/users/users.service';

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const dto = await setUserStatusSchema.parseAsync(await request.json());
    const user = await setUserStatus(auth, context.params.id, dto.status, getClientIp(request));
    return successResponse(user, { message: 'User status updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
