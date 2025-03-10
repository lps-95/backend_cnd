// src/application/exceptions/prisma-error.factory.ts
import { EmailConflictException } from '@/application/user/exceptions/email-conflict.exception';
import { InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

/**
 * Interface para a propriedade `meta` dos erros de constraint do Prisma.
 * Especificamente usada para a restrição de unicidade de campos como `email`.
 */
interface PrismaUniqueConstraintMeta {
  target?: string[];
}

/**
 * Classe responsável por tratar erros específicos gerados pelo Prisma.
 */
export class PrismaErrorFactory {
  /**
   * Método estático que trata erros relacionados a operações no banco de dados usando o Prisma.
   * @param error O erro gerado pelo Prisma.
   * @throws Uma exceção personalizada com base no código do erro.
   */
  static handle(error: unknown): never {
    if (error instanceof PrismaClientKnownRequestError) {
      const meta = error.meta as PrismaUniqueConstraintMeta;

      // Verifica se o erro é uma violação de constraint de unicidade para o campo 'email'
      if (error.code === 'P2002' && meta.target?.includes('email')) {
        throw new EmailConflictException(); // Lança uma exceção específica para conflito de email
      }

      // Caso não seja um erro de 'email', lança um erro genérico de servidor
      throw new InternalServerErrorException(
        'Erro ao processar a solicitação.',
      );
    }

    // Se o erro não for do tipo esperado, lança um erro genérico
    throw new InternalServerErrorException(
      'Erro desconhecido no banco de dados.',
    );
  }
}
