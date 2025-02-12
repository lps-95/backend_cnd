import type { Token } from '@prisma/client'
import { TokenType } from '@prisma/client'
import { randomUUID } from 'crypto'

export class InMemoryTokensRepository {
  public items: Token[] = []

  /**
   * 🔹 Cria um novo token de sessão
   */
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

  /**
   * 🔹 Retorna um token válido (não expirado) associado a uma sessão
   */
  async findBySessionId(sessionId: string): Promise<Token | null> {
    const token = this.items.find((t) => t.session_id === sessionId)
    if (!token) return null

    // 🔹 Verifica se o token expirou
    if (token.expires_at && new Date(token.expires_at) < new Date()) {
      return null
    }

    return token
  }

  /**
   * 🔹 Remove todos os tokens associados a uma sessão específica
   */
  async deleteBySessionId(sessionId: string): Promise<{ count: number }> {
    const beforeDelete = this.items.length
    this.items = this.items.filter((token) => token.session_id !== sessionId)
    return { count: beforeDelete - this.items.length } // 🔹 Retorna um objeto igual ao `BatchPayload` do Prisma
  }

  /**
   * 🔹 Invalida tokens associados a uma ou mais sessões
   */
  async invalidate(sessionIds: string | string[]): Promise<void> {
    const sessionsToInvalidate = Array.isArray(sessionIds)
      ? sessionIds
      : [sessionIds]

    this.items = this.items.filter(
      (token) => !sessionsToInvalidate.includes(token.session_id ?? '')
    )
  }
  async deleteByUserId(userId: string): Promise<{ count: number }> {
    const beforeDelete = this.items.length
    this.items = this.items.filter((token) => token.userId !== userId)
    return { count: beforeDelete - this.items.length }
  }
}
