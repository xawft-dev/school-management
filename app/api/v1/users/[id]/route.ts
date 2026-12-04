import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateUserSchema } from '@/dtos/users/users.dto';
import { getUserById, updateUser } from '@/services/users/users.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const user = await getUserById(auth, context.params.id);
    return successResponse(user);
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
    const dto = await updateUserSchema.parseAsync(await request.json());
    const user = await updateUser(auth, context.params.id, dto, getClientIp(request));
    return successResponse(user, { message: 'User updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
