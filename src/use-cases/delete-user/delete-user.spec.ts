import { InMemoryUsersRepository } from '@/repositories/in-memory/in-memory-users-repository'
import { beforeEach, describe, expect, it } from 'vitest'
import { DeleteUserUseCase } from './delete-user'

let usersRepository: InMemoryUsersRepository
let sut: DeleteUserUseCase

describe('Delete User Use Case', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    sut = new DeleteUserUseCase(usersRepository)
  })

  it('should delete a user', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password_hash: 'hashedpassword',
    })

    await sut.execute(user.id)

    const deletedUser = await usersRepository.findById(user.id)
    expect(deletedUser).toBeNull()
  })

  it('should throw an error if user does not exist', async () => {
    await expect(sut.execute('non-existing-id')).rejects.toThrow(
      'Usuário não encontrado.'
    )
  })
})
