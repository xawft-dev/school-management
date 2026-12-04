import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { logout } from '@/services/auth/auth.service';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    await logout(auth.sessionId, auth.userId, getClientIp(request));

    return successResponse({ signedOut: true }, { message: 'Signed out' });
  } catch {
    // Logging out without a valid session is still a success for the client.
    return successResponse({ signedOut: true }, { message: 'Signed out' });
  }
}
