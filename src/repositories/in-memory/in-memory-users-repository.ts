import { type Prisma, type User } from '@prisma/client'
import { randomUUID } from 'crypto'
import { UsersRepository } from '../user/users-repository'

export class InMemoryUsersRepository implements UsersRepository {
  public items: User[] = []

  async findByEmail(email: string): Promise<User | null> {
    return this.items.find((item) => item.email === email) ?? null
  }

  async findById(id: string) {
    const user = this.items.find((item) => item.id === id)

    if (!user) {
      return null
    }
    return user
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    if (!data.password_hash && data.password_hash !== null) {
      throw new Error('A senha é obrigatória ao criar um usuário')
    }

    const user: User = {
      id: randomUUID(),
      name: data.name ?? null,
      email: data.email,
      password_hash: data.password_hash ?? null,
      avatar_url: data.avatar_url ?? null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: data.deleted_at ? new Date(data.deleted_at) : null,
    }

    this.items.push(user)
    return user
  }

  async createGoogleUser(
    name: string,
    email: string,
    avatar_url?: string
  ): Promise<User> {
    let user = this.items.find((user) => user.email === email)

    if (!user) {
      user = {
        id: randomUUID(),
        name,
        email,
        password_hash: null, // Usuário social não tem senha
        avatar_url: avatar_url ?? null,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      }

      this.items.push(user)
    }
    return user
  }

  async updatePassword(userId: string, newPasswordHash: string): Promise<User> {
    const userIndex = this.items.findIndex((user) => user.id === userId)

    if (userIndex === -1) {
      throw new Error('Usuário não encontrado.')
    }

    this.items[userIndex].password_hash = newPasswordHash
    this.items[userIndex].updated_at = new Date()

    return this.items[userIndex]
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    const index = this.items.findIndex((user) => user.id === id)
    if (index === -1) {
      throw new Error('Usuário não encontrado.')
    }
    const user = this.items[index]

    // Função auxiliar para extrair o valor primitivo.
    function extractValue<T>(
      field: T | { set: T } | null | undefined
    ): T | null | undefined {
      if (field === undefined) return undefined
      if (field === null) return null
      if (typeof field === 'object' && field !== null && 'set' in field) {
        return (field as { set: T }).set
      }
      return field as T
    }

    const updatedUser: User = {
      ...user,
      name:
        extractValue<string>(
          data.name as string | { set: string } | null | undefined
        ) ?? user.name,
      email:
        extractValue<string>(
          data.email as string | { set: string } | null | undefined
        ) ?? user.email,
      password_hash:
        extractValue<string>(
          data.password_hash as string | { set: string } | null | undefined
        ) ?? user.password_hash,
      avatar_url:
        extractValue<string>(
          data.avatar_url as string | { set: string } | null | undefined
        ) ?? user.avatar_url,
      deleted_at:
        data.deleted_at !== undefined
          ? extractValue<Date | string>(
              data.deleted_at as
                | Date
                | string
                | { set: Date | string }
                | null
                | undefined
            ) === null
            ? null
            : new Date(
                extractValue<Date | string>(
                  data.deleted_at as
                    | Date
                    | string
                    | { set: Date | string }
                    | null
                    | undefined
                ) as string | Date
              )
          : user.deleted_at,
      updated_at: new Date(),
    }

    this.items[index] = updatedUser
    return updatedUser
  }

  async delete(id: string): Promise<void> {
    const index = this.items.findIndex((user) => user.id === id)
    if (index === -1) {
      throw new Error('Usuário não encontrado.')
    }
    this.items.splice(index, 1)
  }
}
