import type { Token } from '@prisma/client'
import { TokenType } from '@prisma/client'
import { randomUUID } from 'crypto'

export class InMemoryTokensRepository {
  public items: Token[] = []

  async create(
    userId: string,
    sessionId: string,
    expiresAt: Date
  ): Promise<Token> {
    const token: Token = {
      id: randomUUID(), // ✅ Gerando um ID único para o token
      userId,
      session_id: sessionId, // ✅ Associando ao ID da sessão correta
      type: TokenType.AUTH_SESSION,
      created_at: new Date(),
      expires_at: expiresAt,
    }

    this.items.push(token)
    return token
  }

  async findBySessionId(sessionId: string): Promise<Token | null> {
    return this.items.find((token) => token.session_id === sessionId) ?? null
  }

  async deleteBySessionId(sessionId: string): Promise<{ count: number }> {
    const beforeDelete = this.items.length
    this.items = this.items.filter((token) => token.session_id !== sessionId)
    return { count: beforeDelete - this.items.length } // 🔹 Retorna um objeto igual ao `BatchPayload`
  }
}
