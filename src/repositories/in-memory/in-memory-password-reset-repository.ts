import { Token, TokenType } from '@prisma/client'
import { randomUUID } from 'crypto'
import type { PasswordResetRepository } from '../user/password-reset-repository'

export class InMemoryPasswordResetRepository
  implements PasswordResetRepository
{
  public items: Token[] = []

  async create(userId: string, expiresAt: Date): Promise<Token> {
    const token: Token = {
      id: randomUUID(),
      userId,
      type: TokenType.PASSWORD_RECOVER,
      created_at: new Date(),
      expires_at: expiresAt,
      session_id: null, // Password reset tokens don't have an associated session
    }

    this.items.push(token)
    return token
  }

  async findByToken(tokenId: string): Promise<Token | null> {
    return this.items.find((token) => token.id === tokenId) ?? null
  }

  async findById(id: string): Promise<Token | null> {
    return this.items.find((item) => item.id === id) ?? null
  }

  async delete(tokenId: string): Promise<void> {
    const tokenIndex = this.items.findIndex((token) => token.id === tokenId)
    if (tokenIndex === -1) {
      throw new Error('Token not found.')
    }
    this.items.splice(tokenIndex, 1)
  }
}
