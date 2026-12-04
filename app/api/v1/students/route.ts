import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { parsePagination } from '@/common/validation/pagination';
import { createStudentSchema, listStudentsQuerySchema } from '@/dtos/students/students.dto';
import { createStudent, listStudents } from '@/services/students/students.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const pagination = parsePagination(request.nextUrl.searchParams);
    const filters = listStudentsQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const result = await listStudents(auth, { ...pagination, ...filters });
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
    const dto = await createStudentSchema.parseAsync(await request.json());
    const result = await createStudent(auth, dto, getClientIp(request));
    return createdResponse(result, 'Student created');
  } catch (error) {
    return errorResponse(error);
  }
}
