// tests/get-user-profile.spec.ts

import { InMemoryUsersRepository } from '@/repositories/in-memory/in-memory-users-repository'
import { UsersRepository } from '@/repositories/user/users-repository'
import { beforeEach, describe, expect, it } from 'vitest'
import { GetUserProfileUseCase } from './get-user-profile'

let usersRepository: UsersRepository
let sut: GetUserProfileUseCase

describe('Get User Profile Use Case', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    sut = new GetUserProfileUseCase(usersRepository)
  })

  it('should return the user profile if user exists', async () => {
    // Cria um usuário de teste
    const createdUser = await usersRepository.create({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password_hash: 'hashedpassword', // valor fictício para o teste
    })

    // Executa o use case para obter o perfil
    const profile = await sut.execute(createdUser.id)

    expect(profile).toEqual({
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      avatar_url: createdUser.avatar_url,
      created_at: createdUser.created_at,
      updated_at: createdUser.updated_at,
    })
  })

  it('should throw an error if user is not found', async () => {
    await expect(sut.execute('non-existing-id')).rejects.toThrow(
      'User not found'
    )
  })
})
