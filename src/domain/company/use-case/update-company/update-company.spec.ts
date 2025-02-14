// src/domain/company/use-case/update-company/update-company.spec.ts
import { PrismaSessionsRepository } from '@/domain/auth/repositories/prisma/prisma-session-repository'
import { InMemoryCompaniesRepository } from '@/domain/company/repositories/in-memory/in-memory-company-repository'
import { InMemoryUsersRepository } from '@/domain/user/repositories/in-memory/in-memory-users-repository'
import { createTestAppWithRepo } from '@/test/createTestApp'

import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('Update Company Controller', () => {
  let companiesRepository: InMemoryCompaniesRepository
  let usersRepository: InMemoryUsersRepository
  let app: ReturnType<typeof createTestAppWithRepo>
  let companyId: string
  let user: any

  beforeEach(async () => {
    companiesRepository = new InMemoryCompaniesRepository()
    usersRepository = new InMemoryUsersRepository()

    // Cria um usuário (admin)
    user = await usersRepository.create({
      id: uuidv4(),
      name: 'Admin User',
      email: 'admin@example.com',
      password_hash: 'hashedpassword',
      avatar_url: null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    })

    // Cria a empresa no repositório in-memory
    const company = await companiesRepository.create({
      name: 'Old Company',
      cnpj: '12345678000195',
      owner: { connect: { id: user.id } },
    })
    companyId = company.id

    console.log('Companies in repo:', companiesRepository.items)

    // Mocka uma sessão válida, se necessário
    vi.spyOn(PrismaSessionsRepository.prototype, 'findById').mockResolvedValue({
      id: 'session-id',
      expires_at: new Date(Date.now() + 60 * 60 * 1000),
    } as any)

    // Cria o app de teste injetando o mesmo repositório
    app = createTestAppWithRepo(companiesRepository)
  })

  it('should update company data successfully', async () => {
    const updateData = {
      name: 'Updated Company',
      cnpj: '98765432000195',
      phone: '9876543210',
    }

    // Gera um token JWT (mesmo que o endpoint de teste não valide explicitamente)
    const jwtSecret = process.env.JWT_SECRET || 'default_secret'
    const token = jwt.sign(
      { id: user.id, email: user.email, sessionId: 'session-id' },
      jwtSecret,
      { expiresIn: '1h' }
    )

    const response = await app.inject({
      method: 'PUT',
      url: `/companies/${companyId}`,
      headers: { Authorization: `Bearer ${token}` },
      payload: updateData,
    })

    expect(response.statusCode).toBe(200)

    const responseBody = JSON.parse(response.body)
    expect(responseBody.name).toBe(updateData.name)
    expect(responseBody.cnpj).toBe(updateData.cnpj)
    expect(responseBody.phone).toBe(updateData.phone)
  })
})
