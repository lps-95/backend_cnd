// src/application/schemas/employee.schema.ts
import { UserRole } from '@/domain/entities/employee.entity';
import { z } from 'zod';

// Se você estiver usando um enum unificado, certifique-se de importar dele mesmo
export const createEmployeeSchema = z.object({
  userId: z.string().uuid({ message: 'User ID deve ser um UUID válido' }),
  role: z.nativeEnum(UserRole, {
    errorMap: () => ({ message: 'Papel inválido. Use ADMIN ou EMPLOYEE.' }),
  }),
});

export const updateEmployeeSchema = z.object({
  role: z.nativeEnum(UserRole).optional(),
});

export type CreateEmployeeSchema = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeSchema = z.infer<typeof updateEmployeeSchema>;
