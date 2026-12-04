import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { getSession, listTerms } from '@/services/academics/academics.service';

type Ctx = { params: { id: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    await getSession(auth, context.params.id);
    return successResponse(await listTerms(auth, { sessionId: context.params.id }));
  } catch (error) {
    return errorResponse(error);
  }
}
