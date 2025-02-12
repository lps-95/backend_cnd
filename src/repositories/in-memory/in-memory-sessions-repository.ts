import { Session } from '@prisma/client'
import { randomUUID } from 'crypto'

export class InMemorySessionsRepository {
  public items: Session[] = []

  async create(userId: string): Promise<Session> {
    const session: Session = {
      id: randomUUID(),
      userId,
      created_at: new Date(),
      expires_at: new Date(Date.now() + 1000 * 60 * 60), // 1h de validade
    }

    this.items.push(session)
    return session
  }

  async findById(sessionId: string): Promise<Session | null> {
    const session =
      this.items.find((session) => session.id === sessionId) ?? null
    if (session && new Date(session.expires_at) < new Date()) {
      return null
    }
    return session
  }

  async delete(sessionId: string): Promise<Session> {
    const sessionIndex = this.items.findIndex(
      (session) => session.id === sessionId
    )

    if (sessionIndex === -1) {
      throw new Error('Sessão não encontrada') // 🔹 Lança um erro se a sessão não existir
    }

    const [deletedSession] = this.items.splice(sessionIndex, 1) // Remove e retorna a sessão

    return deletedSession // 🔹 Agora sempre retorna um objeto válido
  }

  expireSession(sessionId: string): void {
    const session = this.items.find((s: Session) => s.id === sessionId)
    if (session) {
      session.expires_at = new Date(Date.now() - 1000) // define a data no passado
    }
  }
}
