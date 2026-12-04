import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { paginationMeta, paginationOffset, parsePagination } from '@/common/validation/pagination';
import {
  createEnrollmentSchema,
  listEnrollmentsQuerySchema,
} from '@/dtos/academics/academics.dto';
import { createEnrollment, listEnrollments } from '@/services/academics/enrollments.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const pagination = parsePagination(request.nextUrl.searchParams);
    const filters = listEnrollmentsQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const { items, total } = await listEnrollments(auth, {
      ...pagination,
      offset: paginationOffset(pagination),
      ...filters,
    });
    return successResponse(items, {
      meta: paginationMeta(total, pagination),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createEnrollmentSchema.parseAsync(await request.json());
    const result = await createEnrollment(auth, dto, getClientIp(request));
    return createdResponse(result, 'Enrollment created');
  } catch (error) {
    return errorResponse(error);
  }
}
