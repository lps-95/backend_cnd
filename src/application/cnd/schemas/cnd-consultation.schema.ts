// src/application/schemas/cnd-consultation.schema.ts
import { z } from 'zod';

export const createCndConsultationSchema = z.object({
  companyId: z.string().min(1, 'O ID da empresa é obrigatório'),
  organId: z.string().min(1, 'O ID do órgão é obrigatório'),
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED'], {
    errorMap: () => ({ message: 'Status inválido' }),
  }),
});

export const updateCndConsultationSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED']).optional(),
  resultUrl: z.string().optional(),
});

export type CreateCndConsultationSchema = z.infer<
  typeof createCndConsultationSchema
>;
export type UpdateCndConsultationSchema = z.infer<
  typeof updateCndConsultationSchema
>;
