// src/domain/interfaces/employee.interface.ts
import type { UserRole } from '@prisma/client';

export interface ICompany {
  id: string;
  name: string;
  cnpj: string;
  // Adicione outros campos que precisar...
}

export interface IEmployee {
  id: string;
  updated_at: Date;
  role: UserRole;
  company_id: string;
  end_date: Date | null;
  start_date: Date;
  user_id: string;
  company: ICompany; // Agora temos a relação com a empresa
}
