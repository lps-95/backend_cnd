import { User } from '@/domain/entities/user.entity';
import * as bcrypt from 'bcryptjs';

export class UserFactory {
  static async createUserWithHash({
    email,
    password,
  }: {
    email: string;
    password: string;
  }): Promise<User> {
    const passwordHash = await bcrypt.hash(password, 10);
    return {
      id: 'user-id-mock',
      email,
      passwordHash,
      name: 'Usuário Mock',
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      employees: [
        {
          companyId: 'mock-company-id',
          role: 'ADMIN', // 🔥 Adicionando um papel válido
        },
      ],
    } as User;
  }
}
