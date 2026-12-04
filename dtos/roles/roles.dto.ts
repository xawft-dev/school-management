import { z } from 'zod';

import { uuidSchema } from '@/common/validation/parse';

export const createRoleSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(/^[A-Z0-9_]+$/, 'Role code must be uppercase letters, numbers and underscores'),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).nullish(),
  rank: z.number().int().min(0).max(99),
  permissionCodes: z.array(z.string().trim().min(1)).optional(),
});

export const updateRoleSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().max(500).nullish(),
    rank: z.number().int().min(0).max(99).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), {
    message: 'Provide at least one field to update',
  });

export const setRolePermissionsSchema = z.object({
  permissionCodes: z.array(z.string().trim().min(1)),
});

export const roleIdSchema = uuidSchema('roleId');

export type CreateRoleDto = z.infer<typeof createRoleSchema>;
export type UpdateRoleDto = z.infer<typeof updateRoleSchema>;
export type SetRolePermissionsDto = z.infer<typeof setRolePermissionsSchema>;
