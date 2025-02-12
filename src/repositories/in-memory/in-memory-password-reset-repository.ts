import { Token, TokenType } from '@prisma/client'
import { randomUUID } from 'crypto'

export class InMemoryPasswordResetRepository {
  public items: Token[] = []

  async create(userId: string, expiresAt: Date): Promise<Token> {
    const token: Token = {
      id: randomUUID(),
      userId,
      type: TokenType.PASSWORD_RECOVER,
      created_at: new Date(),
      expires_at: expiresAt,
      session_id: null, // Tokens de recuperação não têm sessão vinculada
    }

    this.items.push(token)
    return token
  }

  async findByToken(tokenId: string): Promise<Token | null> {
    return this.items.find((token) => token.id === tokenId) ?? null
  }

  async delete(tokenId: string): Promise<Token> {
    const tokenIndex = this.items.findIndex((token) => token.id === tokenId)

    if (tokenIndex === -1) {
      throw new Error('Token não encontrado.') // 🔹 Agora garantimos que sempre retorna um Token
    }

    const deletedToken = this.items[tokenIndex]
    this.items.splice(tokenIndex, 1) // Remove o token do array

    return deletedToken // 🔹 Agora sempre retorna um Token válido
  }
}
