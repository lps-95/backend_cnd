import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['dev', 'production', 'test']).default('dev'),
  PORT: z.coerce.number().default(3333),
  JWT_SECRET: z.string().min(14).max(128), // 🔹 Garante que o JWT_SECRET é seguro
  SMTP_USER: z.string().email(), // ✅ Validando e-mail do SMTP
  SMTP_PASS: z.string().min(6), // ✅ Senha deve ter pelo menos 6 caracteres
  FRONTEND_URL: z.string().url(), // 🔹 URL do frontend para reset de senha
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  GOOGLE_REDIRECT_URI: z.string().url(),
})

const _env = envSchema.safeParse(process.env)

if (!_env.success) {
  console.error('❌ Invalid environment variables:', _env.error.format())
  throw new Error('Invalid environment variables')
}

export const env = _env.data
