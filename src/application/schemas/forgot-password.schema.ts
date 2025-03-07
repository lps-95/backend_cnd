// src/application/schemas/forgot-password.schema.ts
import { z } from 'zod';

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .email('Formato de e-mail inválido')
    .min(1, 'E-mail é obrigatório'),
});

export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
