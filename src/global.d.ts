// src/types/express.d.ts
import type { UserRole } from '@/domain/entities/employee.entity';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        employees?: { companyId: string; role: UserRole }[];
      };
    }
  }
}

export {}; // Garante que esse arquivo é um módulo
