import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateGuardianSchema } from '@/dtos/parents/parents.dto';
import {
  removeGuardianLink,
  updateGuardianLink,
} from '@/services/parents/parents.service';

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string; guardianId: string } },
) {
  try {
    const auth = await requireAuth();
    const dto = await updateGuardianSchema.parseAsync(await request.json());
    const guardian = await updateGuardianLink(
      auth,
      context.params.id,
      context.params.guardianId,
      dto,
      getClientIp(request),
    );
    return successResponse(guardian, { message: 'Guardian updated' });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: { id: string; guardianId: string } },
) {
  try {
    const auth = await requireAuth();
    await removeGuardianLink(auth, context.params.id, context.params.guardianId, getClientIp(request));
    return successResponse(null, { message: 'Guardian unlinked' });
  } catch (error) {
    return errorResponse(error);
  }
}
