import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryUsersRepository } from '../../repositories/in-memory/in-memory-users-repository'
import { DeleteUserUseCase } from './delete-user-use-case'

let usersRepository: InMemoryUsersRepository
let sut: DeleteUserUseCase

describe('Delete User Use Case', () => {
  // Alterado para "User" e não "Company"
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    sut = new DeleteUserUseCase(usersRepository)
  })

  it('should delete a user', async () => {
    const user = await usersRepository.create({
      name: 'Test User',
      email: 'test@example.com',
      password_hash: null,
      avatar_url: null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    })

    await sut.execute(user.id)

    const deletedUser = await usersRepository.findById(user.id)
    expect(deletedUser).toBeNull()
  })

  it('should throw an error if user does not exist', async () => {
    await expect(sut.execute('non-existing-id')).rejects.toThrow(
      'User not found.' // Alterado para "User not found."
    )
  })
})
