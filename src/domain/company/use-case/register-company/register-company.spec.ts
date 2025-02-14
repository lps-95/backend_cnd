import { InMemoryUsersRepository } from '@/domain/user/repositories/in-memory/in-memory-users-repository'

import { InMemoryCompaniesRepository } from '@/domain/company/repositories/in-memory/in-memory-company-repository'
import type { User } from '@prisma/client'
import { beforeEach, describe, expect, it } from 'vitest'

import { UserNotFoundError } from '@/domain/user/errors/user-not-found-error'
import { CompanyAlreadyExistsError } from '../../errors/company-already-exists-error'
import { RegisterCompanyUseCase } from './register-company-use-case'

let companiesRepository: InMemoryCompaniesRepository
let usersRepository: InMemoryUsersRepository
let registerCompanyUseCase: RegisterCompanyUseCase

describe('Create Company', () => {
  beforeEach(() => {
    companiesRepository = new InMemoryCompaniesRepository()
    usersRepository = new InMemoryUsersRepository()
    registerCompanyUseCase = new RegisterCompanyUseCase(
      usersRepository,
      companiesRepository
    )
  })

  it('should allow creating a company', async () => {
    // Create a user beforehand to ensure they exist
    const user: User = await usersRepository.create({
      id: 'user-1',
      name: 'John Doe',
      email: 'john@example.com',
      password_hash: 'hashedpassword',
      avatar_url: null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    })

    const company = await registerCompanyUseCase.execute({
      user_id: user.id, // Corrected from `ownerId` to `user_id`
      name: 'My Company',
      cnpj: '12345678000195',
    })

    expect(company).toHaveProperty('company.id')
    expect(company.company.name).toBe('My Company') // Corrected access to name
    expect(company.company.cnpj).toBe('12345678000195') // Corrected access to CNPJ
    expect(companiesRepository.items.length).toBe(1)
  })

  it('should not allow creating a company with duplicate CNPJ', async () => {
    // Create the user first
    const user: User = await usersRepository.create({
      id: 'user-2',
      name: 'Carlos Silva',
      email: 'carlos@example.com',
      password_hash: 'hashedpassword',
      avatar_url: null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    })

    await registerCompanyUseCase.execute({
      user_id: user.id, // Corrected from `ownerId` to `user_id`
      name: 'Company X',
      cnpj: '12345678000195',
    })

    await expect(() =>
      registerCompanyUseCase.execute({
        user_id: user.id, // Corrected from `ownerId` to `user_id`
        name: 'Company Y',
        cnpj: '12345678000195',
      })
    ).rejects.toThrowError(CompanyAlreadyExistsError)
  })

  it('should not allow creating a company for a non-existing user', async () => {
    await expect(() =>
      registerCompanyUseCase.execute({
        user_id: 'non-existing-user', // Non-existing user
        name: 'Company Z',
        cnpj: '98765432000110',
      })
    ).rejects.toThrowError(UserNotFoundError) // Now expects the correct error
  })
})
