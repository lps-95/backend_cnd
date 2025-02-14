import { beforeEach, describe, expect, it, vi } from 'vitest'

import { InMemoryUsersRepository } from '@/domain/user/repositories/in-memory/in-memory-users-repository'
import axios from 'axios'
import { GoogleAuthUseCase } from './google-auth'

vi.mock('axios') // 🔹 Mockamos o Axios para evitar chamadas reais ao Google

let usersRepository: InMemoryUsersRepository
let googleAuthUseCase: GoogleAuthUseCase

describe('Google Auth Use Case', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    googleAuthUseCase = new GoogleAuthUseCase(usersRepository)
  })

  it('should create a new user if they do not exist', async () => {
    vi.mocked(axios.post).mockResolvedValue({
      data: { access_token: 'fake_access_token' },
    })

    vi.mocked(axios.get).mockResolvedValue({
      data: {
        id: 'google_id',
        email: 'newuser@example.com',
        name: 'New User',
        picture: 'https://example.com/avatar.png',
      },
    })

    const user = await googleAuthUseCase.execute({ code: 'fake_code' })

    expect(user).toHaveProperty('id')
    expect(user.email).toBe('newuser@example.com')
  })

  it('should authenticate an existing user', async () => {
    await usersRepository.create({
      name: 'Existing User',
      email: 'existing@example.com',
      password_hash: null, // 🔹 Usuário do Google não tem senha
      avatar_url: 'https://example.com/avatar.png',
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    })

    vi.mocked(axios.post).mockResolvedValue({
      data: { access_token: 'fake_access_token' },
    })

    vi.mocked(axios.get).mockResolvedValue({
      data: {
        id: 'google_id',
        email: 'existing@example.com',
        name: 'Existing User',
        picture: 'https://example.com/avatar.png',
      },
    })

    const user = await googleAuthUseCase.execute({ code: 'fake_code' })

    expect(user.email).toBe('existing@example.com')
  })
})
