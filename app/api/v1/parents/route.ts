import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { parsePagination } from '@/common/validation/pagination';
import { createParentSchema } from '@/dtos/parents/parents.dto';
import { createParent, listParents } from '@/services/parents/parents.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const pagination = parsePagination(request.nextUrl.searchParams);
    const result = await listParents(auth, pagination);
    return successResponse(result.items, {
      meta: { page: pagination.page, limit: pagination.limit, total: result.total },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createParentSchema.parseAsync(await request.json());
    const parent = await createParent(auth, dto, getClientIp(request));
    return createdResponse(parent, 'Parent created');
  } catch (error) {
    return errorResponse(error);
  }
}
