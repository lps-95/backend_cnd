import type { Token } from '@prisma/client'

/**
 * Interface para lidar com Tokens (AUTH_SESSION, etc.)
 */
export interface TokensRepository {
  /**
   * Cria e persiste um novo token vinculado a um userId + sessionId
   */
  create(userId: string, sessionId: string, expiresAt: Date): Promise<Token>

  /**
   * Busca o token vinculado a uma sessão específica
   */
  findBySessionId(sessionId: string): Promise<Token | null>

  /**
   * Exclui todos os tokens de um determinado user
   */
  deleteByUserId(userId: string): Promise<{ count: number }>

  /**
   * Invalida (deleta) tokens de uma sessão específica
   */
  deleteBySessionId(sessionId: string): Promise<{ count: number }>
}
