// src/application/schemas/refresh-token.schema.ts
import { z } from 'zod';

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'O refresh token é obrigatório'),
});

export type RefreshTokenSchema = z.infer<typeof refreshTokenSchema>;
