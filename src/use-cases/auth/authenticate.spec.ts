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
    tokensRepository = new InMemoryTokensRepository()
    sut = new AuthenticateUseCase(
      usersRepository,
      sessionsRepository,
      tokensRepository
    )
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
    expect(storedToken).not.toBeNull()
  })

  it('should not authenticate a user with an invalid email format', async () => {
    await expect(
      sut.execute({
        email: 'invalid-email',
        password: 'password123',
      })
    ).rejects.toThrow('Formato de e-mail inválido.')
  })

  it('should not authenticate a deleted user', async () => {
    await usersRepository.create({
      name: 'Deleted User',
      email: 'deleted@example.com',
      password_hash: await hash('password123', 6),
      deleted_at: new Date(),
    })

    await expect(
      sut.execute({
        email: 'deleted@example.com',
        password: 'password123',
      })
    ).rejects.toThrow('Conta não encontrada ou desativada.')
  })

  it('should block login after multiple failed attempts', async () => {
    await usersRepository.create({
      name: 'Brute Force Test',
      email: 'bruteforce@example.com',
      password_hash: await hash('correctpassword', 6),
    })

    for (let i = 0; i < 5; i++) {
      await expect(
        sut.execute({
          email: 'bruteforce@example.com',
          password: 'wrongpassword',
        })
      ).rejects.toThrow(InvalidCredentialsError)
    }

    await expect(
      sut.execute({
        email: 'bruteforce@example.com',
        password: 'correctpassword',
      })
    ).rejects.toThrow('Muitas tentativas de login. Tente novamente mais tarde.')
  })

  it('should not authenticate a user without a password (Google login)', async () => {
    await usersRepository.createGoogleUser(
      'Google User',
      'google@example.com',
      'https://avatar.url'
    )

    await expect(
      sut.execute({
        email: 'google@example.com',
        password: 'randompassword',
      })
    ).rejects.toThrow('Usuário cadastrado via Google. Use o login social.')
  })
  
  it('should not authenticate with an expired session', async () => {
    const user = await usersRepository.create({
      name: 'Session Expired User',
      email: 'expired@example.com',
      password_hash: await hash('password123', 6),
    })

    const { sessionId } = await sut.execute({
      email: 'expired@example.com',
      password: 'password123',
    })

    await sessionsRepository.expireSession(sessionId) // 🔹 Expira a sessão

    await expect(sessionsRepository.findById(sessionId)).resolves.toBeNull() // 🔹 Deve retornar `null`
  })

  it('should revoke a token on logout', async () => {
    const user = await usersRepository.create({
      name: 'Logout User',
      email: 'logout@example.com',
      password_hash: await hash('password123', 6),
    })

    const { sessionId } = await sut.execute({
      email: 'logout@example.com',
      password: 'password123',
    })

    await tokensRepository.invalidate(sessionId) // 🔹 Simulando logout

    await expect(
      tokensRepository.findBySessionId(sessionId)
    ).resolves.toBeNull()
  })

  it('should not allow multiple tokens for the same session', async () => {
    const user = await usersRepository.create({
      name: 'Multi Token User',
      email: 'multi@example.com',
      password_hash: await hash('password123', 6),
    })

    const { sessionId: firstSessionId } = await sut.execute({
      email: 'multi@example.com',
      password: 'password123',
    })

    const { sessionId: secondSessionId } = await sut.execute({
      email: 'multi@example.com',
      password: 'password123',
    })

    expect(firstSessionId).not.toEqual(secondSessionId) // 🔹 Deve gerar uma nova sessão
    expect(await tokensRepository.findBySessionId(firstSessionId)).toBeNull() // 🔹 O primeiro token deve ser inválido
  })
})
