import { InvalidCredentialsError } from '@/domain/auth/errors/invalid-credentials-error'
import { InMemorySessionsRepository } from '@/domain/auth/repositories/in-memory/in-memory-sessions-repository'
import { InMemoryTokensRepository } from '@/domain/auth/repositories/in-memory/in-memory-tokens-repository'

import { InvalidEmailFormatError } from '@/use-cases/errors/invalid-email-format-error'

import { hash } from 'bcryptjs'
import { beforeEach, describe, expect, it } from 'vitest'
import { TooManyLoginAttemptsError } from '../../../../use-cases/errors/too-many-login-attemps-error'

import { InMemoryUsersRepository } from '@/domain/user/repositories/in-memory/in-memory-users-repository'
import { AccountDisabledError } from '../../errors/account-disabled-error'
import { GoogleUserLoginError } from '../../errors/google-user-login-error'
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
    ).rejects.toThrow(InvalidEmailFormatError)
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
    ).rejects.toThrow(AccountDisabledError)
  })

  it('should block login after multiple failed attempts', async () => {
    await usersRepository.create({
      name: 'Brute Force Test',
      email: 'bruteforce@example.com',
      password_hash: await hash('correctpassword', 6),
    })

    // Simulate 5 failed login attempts
    for (let i = 0; i < 5; i++) {
      await expect(
        sut.execute({
          email: 'bruteforce@example.com',
          password: 'wrongpassword',
        })
      ).rejects.toThrow(InvalidCredentialsError)
    }

    // Next attempt (even with the correct password) should throw a TooManyLoginAttemptsError
    await expect(
      sut.execute({
        email: 'bruteforce@example.com',
        password: 'correctpassword',
      })
    ).rejects.toThrow(TooManyLoginAttemptsError)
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
    ).rejects.toThrow(GoogleUserLoginError)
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

    // Simulate expiring the session
    sessionsRepository.expireSession(sessionId)

    await expect(sessionsRepository.findById(sessionId)).resolves.toBeNull()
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

    // Simulate logout by invalidating the token
    await tokensRepository.invalidate(sessionId)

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

    // A new session should be generated for each login
    expect(firstSessionId).not.toEqual(secondSessionId)
    // The token for the first session should be revoked (invalidated)
    expect(await tokensRepository.findBySessionId(firstSessionId)).toBeNull()
  })
})
