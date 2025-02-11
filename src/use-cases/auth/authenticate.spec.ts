import { InMemoryUsersRepository } from '@/repositories/in-memory/in-memory-users-repository'
import type { UsersRepository } from '@/repositories/users-repository'
import { hash } from 'bcryptjs'
import { beforeEach, describe, expect, it } from 'vitest'
import { InvalidCredentialsError } from '../errors/invalid-credentials-error'
import { AuthenticateUseCase } from './authenticate'

let usersRepository: UsersRepository
let sut: AuthenticateUseCase

describe('Authenticate User Use Case', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    sut = new AuthenticateUseCase(usersRepository)
  })

  it('Should authenticate a user with valid credentials', async () => {
    const email = 'john.doe@example.com'
    const password = 'password123'
    const passwordHash = await hash(password, 6)

    await usersRepository.create({
      name: 'John Doe',
      email,
      password_hash: passwordHash,
      role: 'USER',
    })

    const { token } = await sut.execute({
      email,
      password,
    })

    expect(token).toEqual(expect.any(String))
  })

  it('Should not authenticate a user with an incorrect email', async () => {
    const usersRepository = new InMemoryUsersRepository()
    const authenticateUseCase = new AuthenticateUseCase(usersRepository)

    await expect(() =>
      authenticateUseCase.execute({
        email: 'wrong.email@example.com',
        password: 'password123',
      })
    ).rejects.toThrow(InvalidCredentialsError)
  })

  it('Should not authenticate a user with an incorrect password', async () => {
    const usersRepository = new InMemoryUsersRepository()
    const authenticateUseCase = new AuthenticateUseCase(usersRepository)

    const email = 'john.doe@example.com'
    const password = 'password123'
    const passwordHash = await hash(password, 6)

    await usersRepository.create({
      name: 'John Doe',
      email,
      password_hash: passwordHash,
      role: 'USER',
    })

    await expect(() =>
      authenticateUseCase.execute({
        email,
        password: 'wrong_password',
      })
    ).rejects.toThrow(InvalidCredentialsError)
  })
})
