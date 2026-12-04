import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateDepartmentSchema } from '@/dtos/academics/academics.dto';
import {
  getDepartmentOrThrow,
  updateDepartment,
} from '@/services/academics/departments.service';

type Ctx = { params: { id: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    await requireAuth();
    return successResponse(await getDepartmentOrThrow(context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await updateDepartmentSchema.parseAsync(await request.json());
    const result = await updateDepartment(auth, context.params.id, dto, getClientIp(request));
    return successResponse(result, { message: 'Department updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
