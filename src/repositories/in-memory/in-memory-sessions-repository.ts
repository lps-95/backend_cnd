import type { Session } from '@prisma/client'
import { randomUUID } from 'crypto'

export class InMemorySessionsRepository {
  public items: Session[] = []

  async create(userId: string): Promise<Session> {
    const session: Session = {
      id: randomUUID(), // ✅ Gerando um ID aleatório para a sessão
      userId,
      created_at: new Date(),
      expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24), // ✅ Sessão válida por 24h
    }

    this.items.push(session)
    return session
  }

  async findById(sessionId: string): Promise<Session | null> {
    return this.items.find((session) => session.id === sessionId) ?? null
  }

  async delete(sessionId: string): Promise<Session> {
    const sessionIndex = this.items.findIndex(
      (session) => session.id === sessionId
    )

    if (sessionIndex === -1) {
      throw new Error('Session not found') // 🔹 Agora sempre retorna um objeto ou lança um erro
    }

    const deletedSession = this.items[sessionIndex]
    this.items.splice(sessionIndex, 1) // 🔹 Remove a sessão do array

    return deletedSession // 🔹 Sempre retorna a sessão deletada
  }
}
