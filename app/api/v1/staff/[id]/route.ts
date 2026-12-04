import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateStaffSchema } from '@/dtos/staff/staff.dto';
import { getStaffById, updateStaff } from '@/services/staff/staff.service';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const staff = await getStaffById(auth, context.params.id);
    return successResponse(staff);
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
    const dto = await updateStaffSchema.parseAsync(await request.json());
    const staff = await updateStaff(auth, context.params.id, dto, getClientIp(request));
    return successResponse(staff, { message: 'Staff member updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
