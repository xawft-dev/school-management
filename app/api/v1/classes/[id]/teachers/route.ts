import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { z } from 'zod';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { dateString, uuidSchema } from '@/common/validation/parse';
import { assignClassTeacher, listClassTeachers } from '@/services/academics/classes.service';

type Ctx = { params: { id: string } };

const assignClassTeacherSchema = z.object({
  staffId: uuidSchema('staffId'),
  isPrimary: z.boolean().default(false),
  startDate: dateString.optional(),
});

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    return successResponse(await listClassTeachers(auth, context.params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest, context: Ctx) {
  try {
    const auth = await requireAuth();
    const dto = await assignClassTeacherSchema.parseAsync(await request.json());
    const result = await assignClassTeacher(
      auth,
      { ...dto, classId: context.params.id },
      getClientIp(request),
    );
    return createdResponse(result, 'Class teacher assigned');
  } catch (error) {
    return errorResponse(error);
  }
}
