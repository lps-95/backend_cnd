import 'dotenv/config';
import { z } from 'zod';

// 🔥 Define o schema de validação para as variáveis do .env
const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().default(3333),
  JWT_SECRET: z
    .string()
    .min(10, 'JWT_SECRET deve ter pelo menos 10 caracteres'),
  DATABASE_URL: z.string().url('DATABASE_URL deve ser uma URL válida'),
  REDIS_HOST: z.string().optional(), // Opcional para cache
  REDIS_PORT: z.coerce.number().optional(), // Opcional para cache
  GOOGLE_CLIENT_ID: z.string().optional(), // Opcional para OAuth
  GOOGLE_CALLBACK_URL: z.string().optional(), // Opcional para OAuth
  GOOGLE_CLIENT_SECRET: z.string().optional(), // Opcional para OAuth
});

// 🔍 Faz o parse das variáveis de ambiente
const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    '❌ Erro ao validar variáveis de ambiente:',
    parsedEnv.error.format(),
  );
  process.exit(1); // Encerra a aplicação se houver erro
}

// ✅ Exporta as variáveis validadas
export const env = parsedEnv.data;
