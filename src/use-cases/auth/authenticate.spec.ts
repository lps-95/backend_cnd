import { InMemoryUsersRepository } from '@/repositories/in-memory/in-memory-users-repository'
import { hash } from 'bcryptjs'
import { describe, expect, it } from 'vitest'
import { InvalidCredentialsError } from '../errors/invalid-credentials-error'
import { AuthenticateUseCase } from './authenticate'

describe('Authenticate User Use Case', () => {
  it('Should authenticate a user with valid credentials', async () => {
    const userRepository = new InMemoryUsersRepository()
    const authenticateUseCase = new AuthenticateUseCase(userRepository)

    const email = 'john.doe@example.com'
    const password = 'password123'
    const passwordHash = await hash(password, 6)

    await userRepository.create({
      name: 'John Doe',
      email,
      password_hash: passwordHash,
      role: 'USER',
    })

    const { token } = await authenticateUseCase.execute({
      email,
      password,
    })

    expect(token).toEqual(expect.any(String))
  })

  it('Should not authenticate a user with an incorrect email', async () => {
    const userRepository = new InMemoryUsersRepository()
    const authenticateUseCase = new AuthenticateUseCase(userRepository)

    await expect(() =>
      authenticateUseCase.execute({
        email: 'wrong.email@example.com',
        password: 'password123',
      })
    ).rejects.toThrow(InvalidCredentialsError)
  })

  it('Should not authenticate a user with an incorrect password', async () => {
    const userRepository = new InMemoryUsersRepository()
    const authenticateUseCase = new AuthenticateUseCase(userRepository)

    const email = 'john.doe@example.com'
    const password = 'password123'
    const passwordHash = await hash(password, 6)

    await userRepository.create({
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
