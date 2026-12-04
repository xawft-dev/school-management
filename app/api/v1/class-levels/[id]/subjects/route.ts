import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { setLevelSubjectsSchema } from '@/dtos/academics/academics.dto';
import {
  listLevelSubjects,
  setLevelSubjects,
} from '@/services/academics/classes.service';

type Ctx = { params: { id: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    return successResponse(await listLevelSubjects(auth, context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await setLevelSubjectsSchema.parseAsync(await request.json());
    const result = await setLevelSubjects(
      auth,
      context.params.id,
      dto.subjectIds,
      getClientIp(request),
    );
    return successResponse(result, { message: 'Level subjects updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
