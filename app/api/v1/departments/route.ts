import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { createDepartmentSchema } from '@/dtos/academics/academics.dto';
import { createDepartment, listDepartments } from '@/services/academics/departments.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const includeInactive = request.nextUrl.searchParams.get('includeInactive') === 'true';
    return successResponse(await listDepartments(auth, includeInactive));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createDepartmentSchema.parseAsync(await request.json());
    const result = await createDepartment(auth, dto, getClientIp(request));
    return createdResponse(result, 'Department created');
  } catch (error) {
    return errorResponse(error);
  }
}
