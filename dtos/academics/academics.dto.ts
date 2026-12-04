import { z } from 'zod';

import { dateString, uuidSchema } from '@/common/validation/parse';

/* ------------------------------------------------------------------ */
/* Academic sessions and terms                                         */
/* ------------------------------------------------------------------ */

export const createSessionSchema = z.object({
  name: z.string().trim().min(2).max(20),
  startDate: dateString.nullish(),
  endDate: dateString.nullish(),
  isCurrent: z.boolean().default(false),
});

export const updateSessionSchema = z
  .object({
    name: z.string().trim().min(2).max(20).optional(),
    startDate: dateString.nullish(),
    endDate: dateString.nullish(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

export const createTermSchema = z.object({
  sessionId: uuidSchema('sessionId'),
  number: z.number().int().min(1).max(3),
  name: z.string().trim().min(2).max(30),
  startDate: dateString.nullish(),
  endDate: dateString.nullish(),
  nextTermBegins: dateString.nullish(),
});

export const updateTermSchema = z
  .object({
    name: z.string().trim().min(2).max(30).optional(),
    startDate: dateString.nullish(),
    endDate: dateString.nullish(),
    nextTermBegins: dateString.nullish(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

/* ------------------------------------------------------------------ */
/* Departments, class levels, classes                                  */
/* ------------------------------------------------------------------ */

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().max(20).nullish(),
  description: z.string().trim().max(1000).nullish(),
});

export const updateDepartmentSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    code: z.string().trim().max(20).nullish(),
    description: z.string().trim().max(1000).nullish(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

export const classLevelSectionSchema = z.enum([
  'KINDERGARTEN',
  'NURSERY',
  'PRIMARY',
  'JUNIOR_SECONDARY',
  'SENIOR_SECONDARY',
]);

export const createClassLevelSchema = z.object({
  name: z.string().trim().min(1).max(50),
  section: classLevelSectionSchema,
  rank: z.number().int().min(0),
  nextClassLevelId: uuidSchema('nextClassLevelId').nullish(),
});

export const updateClassLevelSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    section: classLevelSectionSchema.optional(),
    rank: z.number().int().min(0).optional(),
    nextClassLevelId: uuidSchema('nextClassLevelId').nullish(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

export const setLevelSubjectsSchema = z.object({
  subjectIds: z.array(uuidSchema('subjectId')).max(50),
});

export const createClassSchema = z.object({
  sessionId: uuidSchema('sessionId'),
  levelId: uuidSchema('levelId'),
  arm: z.string().trim().min(1).max(20).default('A'),
  capacity: z.number().int().min(1).max(500).nullish(),
});

export const updateClassSchema = z
  .object({
    arm: z.string().trim().min(1).max(20).optional(),
    capacity: z.number().int().min(1).max(500).nullish(),
    isArchived: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

/* ------------------------------------------------------------------ */
/* Subjects                                                            */
/* ------------------------------------------------------------------ */

export const listSubjectsQuerySchema = z.object({
  departmentId: uuidSchema('departmentId').optional(),
  includeInactive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const createSubjectSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().max(20).nullish(),
  departmentId: uuidSchema('departmentId').nullish(),
});

export const updateSubjectSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    code: z.string().trim().max(20).nullish(),
    departmentId: uuidSchema('departmentId').nullish(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

/* ------------------------------------------------------------------ */
/* Subject-teacher assignments                                         */
/* ------------------------------------------------------------------ */

export const listSubjectTeachersQuerySchema = z.object({
  includePast: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const assignSubjectTeacherSchema = z.object({
  subjectId: uuidSchema('subjectId'),
  staffId: uuidSchema('staffId'),
  startDate: dateString.optional(),
});

export const closeSubjectTeacherSchema = z.object({
  endDate: dateString,
  replacementAssignmentId: uuidSchema('replacementAssignmentId').nullish(),
});

/* ------------------------------------------------------------------ */
/* Enrollments                                                         */
/* ------------------------------------------------------------------ */

export const listEnrollmentsQuerySchema = z.object({
  sessionId: uuidSchema('sessionId').optional(),
  classLevelId: uuidSchema('classLevelId').optional(),
  classId: uuidSchema('classId').optional(),
  studentId: uuidSchema('studentId').optional(),
  status: z.enum(['PENDING_PLACEMENT', 'ACTIVE', 'ENDED']).optional(),
});

export const createEnrollmentSchema = z.object({
  studentId: uuidSchema('studentId'),
  sessionId: uuidSchema('sessionId'),
  classLevelId: uuidSchema('classLevelId'),
  classId: uuidSchema('classId').nullish(),
});

export const placeEnrollmentSchema = z.object({
  classId: uuidSchema('classId'),
});

export const changeEnrollmentClassSchema = z.object({
  toClassId: uuidSchema('toClassId'),
  effectiveFromTermId: uuidSchema('effectiveFromTermId').nullish(),
  reason: z.string().trim().max(500).nullish(),
});

export const withdrawEnrollmentSchema = z.object({
  endReason: z.enum(['WITHDRAWN', 'TRANSFERRED']),
  endedAt: dateString.nullish(),
});

export const completeEnrollmentSchema = z.object({
  endReason: z.enum(['GRADUATED', 'PROMOTED', 'REPEATED']),
  endedAt: dateString.nullish(),
});

export const setEnrollmentSubjectsSchema = z.object({
  subjectIds: z.array(uuidSchema('subjectId')).max(30),
});
