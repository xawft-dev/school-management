import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { BadRequestError } from '@/common/errors/api-error';
import { errorResponse, successResponse } from '@/common/http/responses';
import { getClientIp } from '@/common/http/request';
import { updateClassLevelSchema } from '@/dtos/academics/academics.dto';
import { updateClassLevel } from '@/services/academics/classes.service';

type Ctx = { params: { id: string } };

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await updateClassLevelSchema.parseAsync(await request.json());
    if (dto.nextClassLevelId === undefined) {
      throw new BadRequestError('nextClassLevelId is required');
    }
    const result = await updateClassLevel(auth, context.params.id, dto, getClientIp(request));
    return successResponse(result, { message: 'Next class level updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
