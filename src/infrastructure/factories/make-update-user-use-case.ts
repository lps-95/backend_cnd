// src/infrastructure/factories/make-update-user-use-case.ts
import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { UpdateUserUseCase } from '@/domain/user/use-case/update-user/update-user'

export function makeUpdateUserUseCase() {
  const usersRepository = new PrismaUsersRepository() // Repositório de usuários (Prisma)
  return new UpdateUserUseCase(usersRepository) // Cria a instância do Use Case
}
