import type { NextRequest } from 'next/server';

import { requireAuth } from '@/common/auth/session';
import { getClientIp } from '@/common/http/request';
import { createdResponse, errorResponse, successResponse } from '@/common/http/responses';
import { createClassLevelSchema } from '@/dtos/academics/academics.dto';
import {
  listClassLevels,
} from '@/services/academics/classes.service';
import { createClassLevel } from '@/services/academics/classes.service';

export async function GET(_request: NextRequest) {
  try {
    const auth = await requireAuth();
    return successResponse(await listClassLevels(auth));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    const dto = await createClassLevelSchema.parseAsync(await request.json());
    const result = await createClassLevel(auth, dto, getClientIp(request));
    return createdResponse(result, 'Class level created');
  } catch (error) {
    return errorResponse(error);
  }
}
