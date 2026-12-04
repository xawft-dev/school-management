import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import {
  assignSubjectTeacherSchema,
  listSubjectTeachersQuerySchema,
} from '@/dtos/academics/academics.dto';
import {
  assignSubjectTeacher,
  listClassSubjectTeachers,
} from '@/services/academics/subjects.service';

type Ctx = { params: { id: string } };

export async function GET(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const query = listSubjectTeachersQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    return successResponse(await listClassSubjectTeachers(auth, context.params.id, query));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await assignSubjectTeacherSchema.parseAsync(await request.json());
    const result = await assignSubjectTeacher(
      auth,
      { ...dto, classId: context.params.id },
      getClientIp(request),
    );
    return createdResponse(result, 'Subject teacher assigned');
  } catch (error) {
    return errorResponse(error);
  }
}
