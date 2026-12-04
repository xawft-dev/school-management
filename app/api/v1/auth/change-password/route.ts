import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { parseJsonBody } from '@/common/validation/parse';
import { changePasswordSchema } from '@/dtos/auth/auth.dto';
import { changePassword } from '@/services/auth/auth.service';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await parseJsonBody(request, changePasswordSchema);

    await changePassword(auth.userId, dto, getClientIp(request));

    return successResponse(
      { changed: true },
      { message: 'Password updated. Please sign in again on other devices.' },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
