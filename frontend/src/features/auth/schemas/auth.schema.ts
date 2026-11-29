import { z } from 'zod';
import { referralPattern } from '@/features/growth/constants';

export const registerSchema = z.object({
  name: z.string().trim().min(3).max(120),

  email: z.email().trim().toLowerCase().max(254),

  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.').max(128),
  referralCode: z.string().trim().toUpperCase().refine(v=>v===''||referralPattern.test(v),'Código de referido inválido.').optional(),
  acceptTerms: z.literal(true),
  acceptPrivacy: z.literal(true),
  legalVersions: z.object({
    terminos: z.object({version:z.string().min(1).max(30),fingerprint:z.string().regex(/^[a-f0-9]{64}$/)}),
    privacidad: z.object({version:z.string().min(1).max(30),fingerprint:z.string().regex(/^[a-f0-9]{64}$/)}),
  }),
});

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase().max(254),

  password: z.string().min(1).max(128),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export type LoginInput = z.infer<typeof loginSchema>;
