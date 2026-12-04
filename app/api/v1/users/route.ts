import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { errorResponse, successResponse } from '@/common/http/responses';
import { parsePagination } from '@/common/validation/pagination';
import { listUsersQuerySchema } from '@/dtos/users/users.dto';
import { listUsers } from '@/services/users/users.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const pagination = parsePagination(request.nextUrl.searchParams);
    const filters = listUsersQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );

    const result = await listUsers(auth, { ...pagination, ...filters });
    return successResponse(result.items, {
      meta: { page: pagination.page, limit: pagination.limit, total: result.total },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
