import { z } from 'zod';

import { emailLower, phoneString, uuidSchema } from '@/common/validation/parse';

export const newParentSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  phone: phoneString.nullish(),
  email: emailLower.nullish(),
  address: z.string().trim().max(300).nullish(),
  createLogin: z.boolean().default(false),
});

export const createParentSchema = newParentSchema;

export const updateParentSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    phone: phoneString.nullish(),
    email: emailLower.nullish(),
    address: z.string().trim().max(300).nullish(),
    emailInvalid: z.boolean().optional(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), {
    message: 'Provide at least one field to update',
  });

export const addGuardianSchema = z
  .object({
    parentId: uuidSchema('parentId').optional(),
    newParent: newParentSchema.omit({ createLogin: true }).extend({ createLogin: z.boolean().default(false) }).optional(),
    relationship: z.string().trim().max(60).nullish(),
    isPrimary: z.boolean().optional(),
    isEmergencyContact: z.boolean().optional(),
    canReceiveResults: z.boolean().optional(),
    canReceiveNotifications: z.boolean().optional(),
    canPickupStudent: z.boolean().optional(),
  })
  .refine((v) => v.parentId || v.newParent, {
    message: 'Provide either parentId or newParent',
  });

export const updateGuardianSchema = z.object({
  relationship: z.string().trim().max(60).nullish(),
  isPrimary: z.boolean().optional(),
  isEmergencyContact: z.boolean().optional(),
  canReceiveResults: z.boolean().optional(),
  canReceiveNotifications: z.boolean().optional(),
  canPickupStudent: z.boolean().optional(),
});

export type NewParentDto = z.infer<typeof newParentSchema>;
export type CreateParentDto = z.infer<typeof createParentSchema>;
export type UpdateParentDto = z.infer<typeof updateParentSchema>;
export type AddGuardianDto = z.infer<typeof addGuardianSchema>;
export type UpdateGuardianDto = z.infer<typeof updateGuardianSchema>;
