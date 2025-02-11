import 'dotenv/config'
import { z } from 'zod'

// 🔹 Definição do esquema de variáveis de ambiente
const envSchema = z.object({
  NODE_ENV: z.enum(['dev', 'production', 'test']).default('dev'),
  PORT: z.coerce.number().default(3333),
  JWT_SECRET: z.string().min(16).max(128), // 🔹 Agora JWT_SECRET é obrigatório
})

// 🔹 Valida as variáveis de ambiente e trata erros
const _env = envSchema.safeParse(process.env)

if (!_env.success) {
  console.error('❌ Invalid environment variables:', _env.error.format())
  throw new Error('Invalid environment variables')
}

// 🔹 Exporta as variáveis validadas
export const env = _env.data
