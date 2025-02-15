// src/use-cases/update-user/update-user.spec.ts
import { UserNotFoundError } from '@/domain/user/errors/user-not-found-error'
import { InMemoryUsersRepository } from '@/domain/user/repositories/in-memory/in-memory-users-repository'
import { hash } from 'bcryptjs'
import { beforeEach, describe, expect, it } from 'vitest'
import { UpdateUserUseCase } from './update-user'

describe('Update User Use Case', () => {
  let usersRepository: InMemoryUsersRepository
  let sut: UpdateUserUseCase
  let user: any

  beforeEach(async () => {
    usersRepository = new InMemoryUsersRepository()
    sut = new UpdateUserUseCase(usersRepository)

    user = await usersRepository.create({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password_hash: await hash('password123', 6),
      avatar_url: 'https://avatar.com/old.png',
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    })
  })

  it('should update user data successfully', async () => {
    // Salva o hash e a data original antes da atualização
    const originalPasswordHash = user.password_hash
    const originalUpdatedAt = user.updated_at.getTime()

    // Aguarda um pouquinho para que updated_at seja realmente maior
    await new Promise((resolve) => setTimeout(resolve, 1))

    const updateData = {
      user_id: user.id,
      name: 'Jane Doe',
      email: 'jane.doe@example.com',
      password: 'newpassword',
      avatar_url: 'https://avatar.com/new.png',
    }

    const { user: updatedUser } = await sut.execute(updateData)

    expect(updatedUser.name).toBe(updateData.name)
    expect(updatedUser.email).toBe(updateData.email)
    expect(updatedUser.avatar_url).toBe(updateData.avatar_url)
    // Compara com o valor original salvo
    expect(updatedUser.password_hash).not.toBe(originalPasswordHash)
    expect(updatedUser.updated_at.getTime()).toBeGreaterThan(originalUpdatedAt)
  })

  it('should throw UserNotFoundError if user does not exist', async () => {
    await expect(
      sut.execute({
        user_id: 'non-existent-id',
        name: 'New Name',
      })
    ).rejects.toThrow(UserNotFoundError)
  })
})
