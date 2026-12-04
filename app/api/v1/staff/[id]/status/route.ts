import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { setStaffStatusSchema } from '@/dtos/staff/staff.dto';
import { setStaffStatus } from '@/services/staff/staff.service';

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const auth = await requireAuth();
    const dto = await setStaffStatusSchema.parseAsync(await request.json());
    const staff = await setStaffStatus(auth, context.params.id, dto.status, getClientIp(request));
    return successResponse(staff, { message: 'Staff status updated' });
  } catch (error) {
    return errorResponse(error);
  }
}
