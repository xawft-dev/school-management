import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateSessionSchema } from '@/dtos/academics/academics.dto';
import { getSession, updateSession } from '@/services/academics/academics.service';

type Ctx = { params: { id: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    return successResponse(await getSession(auth, context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await updateSessionSchema.parseAsync(await request.json());
    const result = await updateSession(auth, context.params.id, dto, getClientIp(request));
    return successResponse(result, { message: 'Academic session updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
