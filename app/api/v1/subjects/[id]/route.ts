import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { errorResponse, successResponse } from '@/common/http/responses';
import { updateSubjectSchema } from '@/dtos/academics/academics.dto';
import {
  deactivateSubject,
  getSubject,
  updateSubject,
} from '@/services/academics/subjects.service';

type Ctx = { params: { id: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    return successResponse(await getSubject(auth, context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await updateSubjectSchema.parseAsync(await request.json());
    const result = await updateSubject(auth, context.params.id, dto, getClientIp(request));
    return successResponse(result, { message: 'Subject updated' });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Soft delete: deactivates the subject; historical references stay intact. */
export async function DELETE(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const result = await deactivateSubject(auth, context.params.id, getClientIp(request));
    return successResponse(result, { message: 'Subject deactivated' });
  } catch (error) {
    return errorResponse(error);
  }
}
