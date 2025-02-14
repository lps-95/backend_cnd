import type { PasswordReset } from '@prisma/client'

export interface PasswordResetRepository {
  create(userId: string, expiresAt: Date): Promise<PasswordReset>
  findById(id: string): Promise<PasswordReset | null>
  delete(id: string): Promise<void>
}
