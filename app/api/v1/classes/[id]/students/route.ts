import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { parsePagination } from '@/common/validation/pagination';
import { listClassStudents } from '@/services/academics/classes.service';

type Ctx = { params: { id: string } };

export async function GET(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const pagination = parsePagination(request.nextUrl.searchParams);
    const items = await listClassStudents(auth, context.params.id, {
      limit: pagination.limit,
      offset: (pagination.page - 1) * pagination.limit,
    });
    return successResponse(items);
  } catch (error) {
    return errorResponse(error);
  }
}
