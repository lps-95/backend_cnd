import { UsersRepository } from '@/repositories/register-user/users-repository'

export class DeleteUserUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute(userId: string): Promise<void> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      throw new Error('Usuário não encontrado.')
    }

    await this.usersRepository.delete(userId)
  }
}
