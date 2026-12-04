import 'server-only';

import { z } from 'zod';

import {
  passwordSchema,
  emailLower,
  dateString,
  nullableDateString,
} from '../../common/validation/parse';

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Email, phone or registration number is required')
    .max(255),
  password: z.string().min(1, 'Password is required'),
});

export type LoginDto = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    path: ['newPassword'],
    message: 'New password must be different from the current password',
  });

export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(1, 'Provide your email, phone or child\u2019s registration number'),
  childRegNo: z.string().trim().max(32).optional(),
});

export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;

export const handlePasswordRequestSchema = z.object({
  action: z.enum(['approve', 'reject']),
  note: z.string().trim().max(500).optional(),
  /** Optional admin-provided temporary password; otherwise one is generated. */
  temporaryPassword: z.string().min(8).max(128).optional(),
});

export type HandlePasswordRequestDto = z.infer<typeof handlePasswordRequestSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  newPassword: passwordSchema,
});

export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;

export const switchRoleSchema = z.object({
  roleId: z.string().uuid('A valid role is required'),
});

export type SwitchRoleDto = z.infer<typeof switchRoleSchema>;
