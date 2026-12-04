import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { revokeSession } from '@/services/auth/auth.service';

export async function DELETE(
  _request: NextRequest,
  context: { params: { sessionId: string } },
) {
  try {
    const auth = await requireAuth();
    await revokeSession(auth.userId, context.params.sessionId);

    return successResponse({ revoked: true }, { message: 'Session revoked' });
  } catch (error) {
    return errorResponse(error);
  }
}
