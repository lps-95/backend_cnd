import { UsersRepository } from '@/domain/user/repositories/users-repository'
import { CompanyNotFoundError } from '@/use-cases/errors/company-not-found-error'

export class DeleteUserUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute(userId: string): Promise<void> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      throw new CompanyNotFoundError()
    }

    await this.usersRepository.delete(userId)
  }
}
