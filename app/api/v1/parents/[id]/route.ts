import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateParentSchema } from '@/dtos/parents/parents.dto';
import { getParent, updateParent } from '@/services/parents/parents.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const parent = await getParent(auth, context.params.id);
    return successResponse(parent);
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
    const dto = await updateParentSchema.parseAsync(await request.json());
    const parent = await updateParent(auth, context.params.id, dto, getClientIp(request));
    return successResponse(parent, { message: 'Parent updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
