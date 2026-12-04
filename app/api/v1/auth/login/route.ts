import type { NextRequest } from 'next/server';

import { getClientIp, getUserAgent } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { requireAuth } from '@/common/auth/session';
import { loginSchema } from '@/dtos/auth/auth.dto';
import { parseJsonBody } from '@/common/validation/parse';
import { login } from '@/services/auth/auth.service';

export async function POST(request: NextRequest) {
  try {
    const dto = await parseJsonBody(request, loginSchema);

    const result = await login(dto, {
      ip: getClientIp(request),
      userAgent: getUserAgent(request),
    });

    return successResponse(result, { message: 'Signed in successfully' });
  } catch (error) {
    return errorResponse(error);
  }
}
