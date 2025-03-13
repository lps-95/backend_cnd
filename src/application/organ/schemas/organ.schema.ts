// src/application/schemas/organ.schema.ts
import { z } from 'zod';

export const createOrganSchema = z.object({
  name: z.string().min(1, 'Nome do órgão é obrigatório'),
  integrationType: z.enum(['SCRAPING', 'API']),
  url: z.string().url('URL inválida'),
});

export const updateOrganSchema = z.object({
  name: z.string().optional(),
  integrationType: z.enum(['SCRAPING', 'API']).optional(),
  url: z.string().url().optional(),
});

export type CreateOrganSchema = z.infer<typeof createOrganSchema>;
export type UpdateOrganSchema = z.infer<typeof updateOrganSchema>;
