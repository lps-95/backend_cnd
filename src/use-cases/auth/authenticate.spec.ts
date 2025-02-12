import { InMemorySessionsRepository } from '@/repositories/in-memory/in-memory-sessions-repository'
import { InMemoryTokensRepository } from '@/repositories/in-memory/in-memory-tokens-repository'
import { InMemoryUsersRepository } from '@/repositories/in-memory/in-memory-users-repository'
import { hash } from 'bcryptjs'
import { beforeEach, describe, expect, it } from 'vitest'
import { InvalidCredentialsError } from '../errors/invalid-credentials-error'
import { AuthenticateUseCase } from './authenticate'

let usersRepository: InMemoryUsersRepository
let sessionsRepository: InMemorySessionsRepository
let tokensRepository: InMemoryTokensRepository
let sut: AuthenticateUseCase

describe('Authenticate Use Case', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    sessionsRepository = new InMemorySessionsRepository()
    tokensRepository = new InMemoryTokensRepository() // ✅ Criando a instância correta
    sut = new AuthenticateUseCase(
      usersRepository,
      sessionsRepository,
      tokensRepository
    ) // ✅ Agora passando corretamente os três parâmetros
  })

  it('should authenticate a user with valid credentials', async () => {
    await usersRepository.create({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password_hash: await hash('123456', 6),
    })

    const { token, sessionId } = await sut.execute({
      email: 'john.doe@example.com',
      password: '123456',
    })

    expect(token).toEqual(expect.any(String))
    expect(sessionId).toEqual(expect.any(String))

    const storedToken = await tokensRepository.findBySessionId(sessionId)
    expect(storedToken).not.toBeNull() // ✅ Testando se o token foi salvo corretamente
  })

  it('should not authenticate a user with an incorrect email', async () => {
    await expect(
      sut.execute({
        email: 'wrong.email@example.com',
        password: '123456',
      })
    ).rejects.toThrow(InvalidCredentialsError)
  })

  it('should not authenticate a user with an incorrect password', async () => {
    await usersRepository.create({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password_hash: await hash('123456', 6),
    })

    await expect(
      sut.execute({
        email: 'john.doe@example.com',
        password: 'wrongpassword',
      })
    ).rejects.toThrow(InvalidCredentialsError)
  })
})
