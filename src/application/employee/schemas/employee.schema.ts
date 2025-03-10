// src/application/schemas/employee.schema.ts
import { z } from 'zod';
import { UserRole } from '@/domain/entities/employee.entity';

export const createEmployeeSchema = z.object({
  userId: z.string().min(1, 'O ID do usuário é obrigatório'),
  role: z.enum([UserRole.ADMIN, UserRole.EMPLOYEE]),
});

export const updateEmployeeSchema = z.object({
  role: z.enum([UserRole.ADMIN, UserRole.EMPLOYEE]).optional(),
});

export type CreateEmployeeSchema = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeSchema = z.infer<typeof updateEmployeeSchema>;
