import { InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { EmailConflictExceptionFilter } from './user/email-conflict.exception';

// Define um tipo para a proprieade meta dos erros de constraint do Prisma
interface PrismaUniqueConstraintMeta {
  target?: string[];
}

export class PrismaErrorFactory {
  static handle(error: unknown): never {
    if (error instanceof PrismaClientKnownRequestError) {
      const meta = error.meta as PrismaUniqueConstraintMeta;
      if (error.code === 'P2002' && meta.target?.includes('email')) {
        throw new EmailConflictExceptionFilter();
      }
    }
    throw new InternalServerErrorException('Erro ao criar o usuário.');
  }
}
