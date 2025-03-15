// src/config/env.ts
import { z } from 'zod';

// Define o schema de validação para as variáveis de ambiente
const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().default(3333),
  JWT_SECRET: z
    .string()
    .min(10, 'JWT_SECRET deve ter pelo menos 10 caracteres'),
  DATABASE_URL: z.string().url('DATABASE_URL deve ser uma URL válida'),
  REDIS_HOST: z.string().optional(),
  REDIS_PORT: z.coerce.number().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CALLBACK_URL: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  TWO_CAPTCHA_API_KEY: z.string().optional(),
});

// config.ts


// Faz o parse das variáveis de ambiente usando process.env
const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    '❌ Erro ao validar variáveis de ambiente:',
    parsedEnv.error.format(),
  );
  process.exit(1); // Encerra a aplicação se houver erro na validação
}

// Exporta as variáveis de ambiente validadas
export const env = parsedEnv.data;
