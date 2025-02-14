import { CndQuery, Prisma } from '@prisma/client'

export interface CndQueryRepository {
  findById(id: string): Promise<CndQuery | null>
  create(data: Prisma.CndQueryCreateInput): Promise<CndQuery>
  getHistory(userId: string): Promise<CndQuery[]>
}
