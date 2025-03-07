// src/application/schemas/company.schema.ts
import { z } from 'zod';

export const createCompanySchema = z.object({
  name: z.string().min(3, 'O nome da empresa deve ter pelo menos 3 caracteres'),
  cnpj: z.string().min(14, 'CNPJ inválido').max(14),
  address: z.string(),
  email: z.string().email('Formato de e-mail inválido').optional(),
});
