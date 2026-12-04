import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateClassLevelSchema } from '@/dtos/academics/academics.dto';
import { getClassLevel, updateClassLevel } from '@/services/academics/classes.service';

type Ctx = { params: { id: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    return successResponse(await getClassLevel(auth, context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await updateClassLevelSchema.parseAsync(await request.json());
    const result = await updateClassLevel(auth, context.params.id, dto, getClientIp(request));
    return successResponse(result, { message: 'Class level updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
