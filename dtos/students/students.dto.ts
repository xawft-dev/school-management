import { z } from 'zod';

import { dateString, uuidSchema } from '@/common/validation/parse';

export const listStudentsQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'WITHDRAWN', 'TRANSFERRED', 'GRADUATED']).optional(),
  sessionId: uuidSchema('sessionId').optional(),
  classLevelId: uuidSchema('classLevelId').optional(),
  classId: uuidSchema('classId').optional(),
});

export const createStudentSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  otherNames: z.string().trim().max(100).nullish(),
  gender: z.enum(['MALE', 'FEMALE']).nullish(),
  dateOfBirth: dateString.nullish(),
  previousSchool: z.string().trim().max(200).nullish(),
  medicalNotes: z.string().trim().max(2000).nullish(),
  admittedAt: dateString.nullish(),
  sessionId: uuidSchema('sessionId').nullish(),
  classLevelId: uuidSchema('classLevelId').nullish(),
});

export const updateStudentSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    otherNames: z.string().trim().max(100).nullish(),
    gender: z.enum(['MALE', 'FEMALE']).nullish(),
    dateOfBirth: dateString.nullish(),
    photoKey: z.string().trim().max(300).nullish(),
    previousSchool: z.string().trim().max(200).nullish(),
    medicalNotes: z.string().trim().max(2000).nullish(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), {
    message: 'Provide at least one field to update',
  });

export const setStudentStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'WITHDRAWN', 'TRANSFERRED', 'GRADUATED']),
});

export type ListStudentsQueryDto = z.infer<typeof listStudentsQuerySchema>;
export type CreateStudentDto = z.infer<typeof createStudentSchema>;
export type UpdateStudentDto = z.infer<typeof updateStudentSchema>;
export type SetStudentStatusDto = z.infer<typeof setStudentStatusSchema>;
