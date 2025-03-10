// src/application/schemas/login-user.schema.ts
import { z } from 'zod';

export const loginUserSchema = z.object({
  email: z.string().email('Formato de e-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

export type LoginUserSchema = z.infer<typeof loginUserSchema>;
