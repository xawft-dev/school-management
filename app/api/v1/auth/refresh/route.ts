import type { NextRequest } from 'next/server';

import { getClientIp, getUserAgent } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { refreshSession } from '@/services/auth/auth.service';

export async function POST(request: NextRequest) {
  try {
    const result = await refreshSession({
      ip: getClientIp(request),
      userAgent: getUserAgent(request),
    });

    return successResponse(result, { message: 'Session refreshed' });
  } catch (error) {
    return errorResponse(error);
  }
}
