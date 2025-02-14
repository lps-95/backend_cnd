import { InMemoryUsersRepository } from '@/domain/user/repositories/in-memory/in-memory-users-repository'

import { InvalidOrExpiredTokenError } from '@/domain/auth/errors/token-expired-error'
import bcrypt from 'bcryptjs'
import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryPasswordResetRepository } from '../../repositories/in-memory/in-memory-password-reset-repository'
import { ResetPasswordUseCase } from './reset-password'

let usersRepository: InMemoryUsersRepository
let passwordResetRepository: InMemoryPasswordResetRepository
let resetPasswordUseCase: ResetPasswordUseCase

describe('Reset Password Use Case', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    passwordResetRepository = new InMemoryPasswordResetRepository()
    resetPasswordUseCase = new ResetPasswordUseCase(
      usersRepository,
      passwordResetRepository
    )
  })

  it('should reset password with a valid token', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'john@example.com',
      password_hash: await bcrypt.hash('oldpassword', 6),
    })

    const tokenData = await passwordResetRepository.create(
      user.id,
      new Date(Date.now() + 1000 * 60 * 10)
    ) // 🔹 Token válido por 10 minutos

    await resetPasswordUseCase.execute({
      token: tokenData.id,
      newPassword: 'newpassword',
    })

    const updatedUser = await usersRepository.findById(user.id)
    const isPasswordUpdated = await bcrypt.compare(
      'newpassword',
      updatedUser!.password_hash!
    )

    expect(isPasswordUpdated).toBe(true)
  })

  it('should not reset password with an invalid token', async () => {
    await expect(
      resetPasswordUseCase.execute({
        token: 'invalid-token',
        newPassword: 'newpassword',
      })
    ).rejects.toThrow(InvalidOrExpiredTokenError)
  })

  it('should not reset password with an expired token', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'john@example.com',
      password_hash: await bcrypt.hash('oldpassword', 6),
    })

    const expiredToken = await passwordResetRepository.create(
      user.id,
      new Date(Date.now() - 1000 * 60 * 10)
    ) // 🔹 Token expirado há 10 minutos

    await expect(
      resetPasswordUseCase.execute({
        token: expiredToken.id,
        newPassword: 'newpassword',
      })
    ).rejects.toThrow(InvalidOrExpiredTokenError)
  })

  it('should ensure password is actually changed after reset', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'john@example.com',
      password_hash: await bcrypt.hash('oldpassword', 6),
    })

    const tokenData = await passwordResetRepository.create(
      user.id,
      new Date(Date.now() + 1000 * 60 * 10)
    ) // 🔹 Token válido por 10 minutos

    await resetPasswordUseCase.execute({
      token: tokenData.id,
      newPassword: 'newpassword',
    })

    const updatedUser = await usersRepository.findById(user.id)
    const isOldPassword = await bcrypt.compare(
      'oldpassword',
      updatedUser!.password_hash!
    )
    const isNewPassword = await bcrypt.compare(
      'newpassword',
      updatedUser!.password_hash!
    )

    expect(isOldPassword).toBe(false) // 🔹 Senha antiga não deve mais funcionar
    expect(isNewPassword).toBe(true) // 🔹 Senha nova deve estar correta
  })
})
