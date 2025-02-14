// src/domain/company/use-case/delete-company/delete-company.spec.ts
import { CompanyNotFoundError } from '@/domain/company/errors/company-not-found-error'
import { InMemoryCompaniesRepository } from '@/domain/company/repositories/in-memory/in-memory-company-repository'
import { beforeEach, describe, expect, it } from 'vitest'
import { DeleteCompanyUseCase } from './delete-company-use-case'

let companiesRepository: InMemoryCompaniesRepository
let sut: DeleteCompanyUseCase

describe('Delete Company Use Case', () => {
  beforeEach(() => {
    companiesRepository = new InMemoryCompaniesRepository()
    sut = new DeleteCompanyUseCase(companiesRepository)
  })

  it('should delete a company', async () => {
    const company = await companiesRepository.create({
      name: 'Test Company',
      cnpj: '12345678000100',
      owner: { connect: { id: 'some-user-id' } },
    })

    await sut.execute(company.id)

    const deletedCompany = await companiesRepository.findById(company.id)
    expect(deletedCompany).toBeNull()
  })

  it('should throw an error if company does not exist', async () => {
    await expect(sut.execute('non-existing-id')).rejects.toThrowError(
      CompanyNotFoundError
    )
  })
})
