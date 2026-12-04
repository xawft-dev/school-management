import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { addGuardianSchema } from '@/dtos/parents/parents.dto';
import {
  addGuardianToStudent,
  listStudentGuardians,
} from '@/services/parents/parents.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const guardians = await listStudentGuardians(auth, context.params.id);
    return successResponse(guardians);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const dto = await addGuardianSchema.parseAsync(await request.json());
    const guardian = await addGuardianToStudent(auth, context.params.id, dto, getClientIp(request));
    return createdResponse(guardian, 'Guardian linked');
  } catch (error) {
    return errorResponse(error);
  }
}
