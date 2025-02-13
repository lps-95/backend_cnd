import { InMemoryUsersRepository } from '@/domain/user/repositories/in-memory-users-repository'
import type { UsersRepository } from '@/domain/user/repositories/users-repository'
import { compare } from 'bcryptjs'
import { beforeEach, describe, expect, it } from 'vitest'

import { UserAlreadyExistsError } from '@/domain/user/errors/user-already-exists-error'
import { RegisterUseCase } from './register-user'

let usersRepository: UsersRepository
let sut: RegisterUseCase

describe('Register User Case', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    sut = new RegisterUseCase(usersRepository)
  })

  it('Should be able to register', async () => {
    const { user } = await sut.execute({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password: 'password123',
    })
    expect(user.id).toEqual(expect.any(String))
  })

  it('Should hash user password upon registration', async () => {
    const { user } = await sut.execute({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password: 'password123',
    })

    const isPasswordCorrectlyHashed = await compare(
      'password123',
      user.password_hash!
    )
    expect(isPasswordCorrectlyHashed).toBe(true)
  })

  it('Should not be able to register with same email twice', async () => {
    await sut.execute({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password: 'password123',
    })

    await expect(
      sut.execute({
        name: 'Jane Doe',
        email: 'john.doe@example.com',
        password: 'new_password123',
      })
    ).rejects.toThrow(UserAlreadyExistsError)
  })
})
