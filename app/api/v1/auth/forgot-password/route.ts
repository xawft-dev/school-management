import type { NextRequest } from 'next/server';

import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { parseJsonBody } from '@/common/validation/parse';
import { forgotPasswordSchema } from '@/dtos/auth/auth.dto';
import { submitPasswordRequest } from '@/services/auth/auth.service';

export async function POST(request: NextRequest) {
  try {
    const dto = await parseJsonBody(request, forgotPasswordSchema);
    const result = await submitPasswordRequest(dto, getClientIp(request));

    return successResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
