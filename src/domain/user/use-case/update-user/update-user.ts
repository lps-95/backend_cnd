// src/use-cases/update-user/update-user.ts
import { UserNotFoundError } from '@/domain/user/errors/user-not-found-error'
import { UsersRepository } from '@/domain/user/repositories/users-repository'
import { User } from '@prisma/client'
import { hash } from 'bcryptjs'

interface UpdateUserRequest {
  user_id: string
  name?: string
  email?: string
  password?: string
  avatar_url?: string
}

interface UpdateUserResponse {
  user: User
}

export class UpdateUserUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({
    user_id,
    name,
    email,
    password,
    avatar_url,
  }: UpdateUserRequest): Promise<UpdateUserResponse> {
    // Verificar se o usuário existe
    const user = await this.usersRepository.findById(user_id)
    if (!user) {
      throw new UserNotFoundError()
    }

    // Atualizar dados do usuário
    if (name) user.name = name
    if (email) user.email = email
    if (password) user.password_hash = await hash(password, 6)
    if (avatar_url) user.avatar_url = avatar_url

    // Atualizar a data de atualização
    user.updated_at = new Date()

    // Salvar as alterações
    const updatedUser = await this.usersRepository.update(user_id, user)

    return { user: updatedUser }
  }
}
