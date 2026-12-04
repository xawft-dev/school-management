import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { parsePagination } from '@/common/validation/pagination';
import { createStaffSchema, listStaffQuerySchema } from '@/dtos/staff/staff.dto';
import { createStaff, listStaff } from '@/services/staff/staff.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const pagination = parsePagination(request.nextUrl.searchParams);
    const filters = listStaffQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );

    const result = await listStaff(auth, { ...pagination, ...filters });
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
    const dto = await createStaffSchema.parseAsync(await request.json());
    const staff = await createStaff(auth, dto, getClientIp(request));
    return createdResponse(staff, 'Staff member created');
  } catch (error) {
    return errorResponse(error);
  }
}
