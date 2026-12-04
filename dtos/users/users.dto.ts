import { z } from 'zod';

import { emailLower, phoneString, uuidSchema } from '@/common/validation/parse';

export const listUsersQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'DISABLED']).optional(),
  hasEmail: z.enum(['true', 'false']).optional(),
});

export const updateUserSchema = z
  .object({
    email: emailLower.nullish(),
    phone: phoneString.nullish(),
    mustChangePassword: z.boolean().optional(),
  })
  .refine(
    (v) => v.email !== undefined || v.phone !== undefined || v.mustChangePassword !== undefined,
    { message: 'Provide at least one field to update' },
  );

export const setUserStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'DISABLED']),
});

export const setUserRolesSchema = z.object({
  roleIds: z.array(uuidSchema('roleId')).min(1, 'A user needs at least one role'),
});

export type ListUsersQueryDto = z.infer<typeof listUsersQuerySchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
export type SetUserStatusDto = z.infer<typeof setUserStatusSchema>;
export type SetUserRolesDto = z.infer<typeof setUserRolesSchema>;
