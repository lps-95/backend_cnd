import type { Session } from '@prisma/client'

/**
 * Interface para lidar com Sessões
 */
export interface SessionsRepository {
  /**
   * Cria e retorna uma nova sessão para um usuário
   */
  create(userId: string): Promise<Session>

  /**
   * Busca uma sessão pelo ID
   */
  findById(sessionId: string): Promise<Session | null>

  /**
   * Marca a sessão como expirada ou a deleta (dependendo da sua escolha)
   */
  delete(sessionId: string): Promise<Session>
}
