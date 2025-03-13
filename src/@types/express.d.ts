import { UserRole } from '@prisma/client';

declare module 'express' {
  export interface Request {
    user?: {
      id: string;
      email: string;
      employees?: { companyId: string; role: UserRole }[];
    };
  }
}

