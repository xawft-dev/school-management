import { z } from 'zod';

import { dateString, emailLower, phoneString, uuidSchema } from '@/common/validation/parse';

export const staffDesignationEnum = z.enum([
  'PRINCIPAL',
  'VICE_PRINCIPAL',
  'TEACHER',
  'HEAD_OF_DEPARTMENT',
  'BURSAR',
  'ACCOUNTANT',
  'FINANCE_OFFICER',
  'CASHIER',
  'SECRETARY',
  'REGISTRAR',
  'ADMINISTRATIVE_OFFICER',
  'ADMINISTRATOR',
  'EXAM_OFFICER',
  'ADMISSIONS_OFFICER',
  'LAB_TECHNICIAN',
  'MAINTENANCE',
  'LIBRARIAN',
  'SCHOOL_COUNSELLOR',
  'SCHOOL_NURSE',
  'IT_SUPPORT',
  'SECURITY',
  'DRIVER',
  'CLEANER',
  'OTHER',
]);

export const listStaffQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'ON_LEAVE', 'RESIGNED']).optional(),
  type: z.enum(['TEACHING', 'NON_TEACHING']).optional(),
  designation: staffDesignationEnum.optional(),
  departmentId: uuidSchema('departmentId').optional(),
});

export const createStaffSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  type: z.enum(['TEACHING', 'NON_TEACHING']),
  designation: staffDesignationEnum,
  jobTitle: z.string().trim().max(120).nullish(),
  departmentId: uuidSchema('departmentId').nullish(),
  phone: phoneString.nullish(),
  email: emailLower.nullish(),
  dateJoined: dateString.nullish(),
  createLogin: z.boolean().default(false),
  roleIds: z.array(uuidSchema('roleId')).optional(),
});

export const updateStaffSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    type: z.enum(['TEACHING', 'NON_TEACHING']).optional(),
    designation: staffDesignationEnum.optional(),
    jobTitle: z.string().trim().max(120).nullish(),
    departmentId: uuidSchema('departmentId').nullish(),
    phone: phoneString.nullish(),
    email: emailLower.nullish(),
    photoKey: z.string().trim().max(300).nullish(),
    dateJoined: dateString.nullish(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), {
    message: 'Provide at least one field to update',
  });

export const setStaffStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'ON_LEAVE', 'RESIGNED']),
});

export type StaffDesignation = z.infer<typeof staffDesignationEnum>;
export type ListStaffQueryDto = z.infer<typeof listStaffQuerySchema>;
export type CreateStaffDto = z.infer<typeof createStaffSchema>;
export type UpdateStaffDto = z.infer<typeof updateStaffSchema>;
export type SetStaffStatusDto = z.infer<typeof setStaffStatusSchema>;
