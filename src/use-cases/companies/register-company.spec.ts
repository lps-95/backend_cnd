import { InMemoryCompaniesRepository } from '@/repositories/in-memory/in-memory-company-repository'
import { InMemoryUsersRepository } from '@/repositories/in-memory/in-memory-users-repository'
import { CompanyAlreadyExistsError } from '@/use-cases/errors/company-already-exists-error'

import { User } from '@prisma/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { UserNotFoundError } from '../errors/user-not-found-error'
import { RegisterCompanyUseCase } from './register-company'

let companiesRepository: InMemoryCompaniesRepository
let usersRepository: InMemoryUsersRepository
let registerCompanyUseCase: RegisterCompanyUseCase

describe('Criar Empresa', () => {
  beforeEach(() => {
    companiesRepository = new InMemoryCompaniesRepository()
    usersRepository = new InMemoryUsersRepository()
    registerCompanyUseCase = new RegisterCompanyUseCase(
      companiesRepository,
      usersRepository
    )
  })

  it('deve permitir criar uma empresa', async () => {
    // 🔹 Criando um usuário antes para garantir que ele existe
    const user: User = await usersRepository.create({
      id: 'user-1',
      name: 'João Silva',
      email: 'joao@email.com',
      password_hash: 'hashedpassword',
      avatar_url: null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    })

    const company = await registerCompanyUseCase.execute({
      user_id: user.id, // 🔹 Corrigido `ownerId` para `user_id`
      name: 'Minha Empresa',
      cnpj: '12345678000195',
    })

    expect(company).toHaveProperty('company.id')
    expect(company.company.name).toBe('Minha Empresa') // 🔹 Corrigido acesso ao nome
    expect(company.company.cnpj).toBe('12345678000195') // 🔹 Corrigido acesso ao CNPJ
    expect(companiesRepository.items.length).toBe(1)
  })

  it('não deve permitir criar uma empresa com CNPJ duplicado', async () => {
    // 🔹 Criando o usuário antes
    const user: User = await usersRepository.create({
      id: 'user-2',
      name: 'Carlos Silva',
      email: 'carlos@email.com',
      password_hash: 'hashedpassword',
      avatar_url: null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    })

    await registerCompanyUseCase.execute({
      user_id: user.id, // 🔹 Corrigido `ownerId` para `user_id`
      name: 'Empresa X',
      cnpj: '12345678000195',
    })

    await expect(() =>
      registerCompanyUseCase.execute({
        user_id: user.id, // 🔹 Corrigido `ownerId` para `user_id`
        name: 'Empresa Y',
        cnpj: '12345678000195',
      })
    ).rejects.toThrowError(CompanyAlreadyExistsError)
  })

  it('não deve permitir criar uma empresa para um usuário inexistente', async () => {
    await expect(() =>
      registerCompanyUseCase.execute({
        user_id: 'non-existing-user', // 🔹 Usuário que não existe
        name: 'Empresa Z',
        cnpj: '98765432000110',
      })
    ).rejects.toThrowError(UserNotFoundError) // 🔹 Agora espera o erro correto
  })
})
