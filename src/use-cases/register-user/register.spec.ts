import { InMemoryUsersRepository } from '@/repositories/in-memory/in-memory-users-repository'
import type { UsersRepository } from '@/repositories/users-repository'
import { compare } from 'bcryptjs'
import { beforeEach, describe, expect, it } from 'vitest'
import { RegisterUseCase } from './register'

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
      role: 'USER',
    })
    expect(user.id).toEqual(expect.any(String))
  })

  it('Should hash user password upon registration', async () => {
    const userRepository = new InMemoryUsersRepository()
    const registerUseCase = new RegisterUseCase(userRepository)

    const { user } = await registerUseCase.execute({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password: 'password123',
      role: 'USER',
    })
    const isPasswordCorrectlyHashed = await compare(
      'password123',
      user.password_hash
    )

    expect(isPasswordCorrectlyHashed).toBe(true)
  })

  it('Should not be able to register with same email twice', () => {
    const email = 'john.doe@example.com'

    sut
      .execute({
        name: 'John Doe',
        email,
        password: 'password123',
        role: 'USER',
      })
      .then(() => {
        expect(
          sut.execute({
            name: 'Jane Doe',
            email,
            password: 'new_password123',
            role: 'USER',
          })
        ).rejects.toThrow('E-mail already exists')
      })
  })
})
