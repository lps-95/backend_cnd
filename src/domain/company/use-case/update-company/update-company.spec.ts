// src/domain/company/use-case/update-company/update-company.spec.ts
import { UpdateCompanyUseCase } from './update-company-use-case'
import { InMemoryCompaniesRepository } from '@/domain/company/repositories/in-memory/in-memory-company-repository'
import { InMemoryUsersRepository } from '@/domain/user/repositories/in-memory/in-memory-users-repository'
import { CompanyNotFoundError } from '@/domain/company/errors/company-not-found-error'
import { Ability } from '@casl/ability'
import { beforeEach, describe, expect, it } from 'vitest'

let companiesRepository: InMemoryCompaniesRepository
let usersRepository: InMemoryUsersRepository
let sut: UpdateCompanyUseCase
let ability: Ability

describe('Update Company Use Case', () => {
  beforeEach(async () => {
    companiesRepository = new InMemoryCompaniesRepository()
    usersRepository = new InMemoryUsersRepository()
    // Para o caso de sucesso, definimos uma ability que permite update em Company (simulando admin)
    ability = new Ability([{ action: 'update', subject: 'Company' }])
    sut = new UpdateCompanyUseCase(companiesRepository, ability)
  })

  it('should update company data successfully', async () => {
    // Cria a empresa no repositório in-memory
    const company = await companiesRepository.create({
      name: 'Old Company',
      cnpj: '12345678000195',
      owner: { connect: { id: 'user-id' } },
    })

    const updateData = {
      companyId: company.id,
      name: 'Updated Company',
      cnpj: '98765432000195',
      phone: '9876543210',
    }

    const { company: updatedCompany } = await sut.execute(updateData)

    expect(updatedCompany.name).toBe(updateData.name)
    expect(updatedCompany.cnpj).toBe(updateData.cnpj)
    expect(updatedCompany.phone).toBe(updateData.phone)
  })

  it('should throw CompanyNotFoundError if company does not exist', async () => {
    const updateData = {
      companyId: 'non-existent-id',
      name: 'Updated Company',
      cnpj: '98765432000195',
      phone: '9876543210',
    }

    await expect(sut.execute(updateData)).rejects.toThrow(CompanyNotFoundError)
  })

  it('should throw error if user does not have permission to update', async () => {
    // Simula um usuário sem permissões: cria uma ability sem a regra de update
    ability = new Ability() // Sem permissões
    sut = new UpdateCompanyUseCase(companiesRepository, ability)

    // Cria a empresa
    const company = await companiesRepository.create({
      name: 'Old Company',
      cnpj: '12345678000195',
      owner: { connect: { id: 'user-id' } },
    })

    const updateData = {
      companyId: company.id,
      name: 'Updated Company',
    }

    await expect(sut.execute(updateData))
      .rejects.toThrow('You do not have permission to update this company')
  })
})
