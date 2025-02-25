import { CreateUserDTO } from '@/application/dtos/user.interface';
import { User } from '@/domain/entities/user.entity';
import { faker } from '@faker-js/faker';
import { hash } from 'bcryptjs';

export class UserFactory {
  /**
   * Cria um usuário com dados padrão (sem hash de senha).
   */
  static createUser(): User {
    return User.create({
      id: faker.string.uuid(),
      name: 'John Doe',
      email: 'john.doe@example.com',
      passwordHash: 'password123', // Exemplo; o hash normalmente é gerado pelo domínio
      avatarUrl: 'https://example.com/avatar.jpg',
      createdAt: new Date(),
      updatedAt: new Date(),
      employees: [],
      deletedAt: null,
    });
  }

  /**
   * Cria um usuário, gerando o hash da senha.
   * @param data Dados parciais para customizar o usuário.
   */
  static async createUserWithHash(
    data?: Partial<CreateUserDTO>,
  ): Promise<User> {
    const plainPassword = data?.password ?? 'password123';
    const hashedPassword = await hash(plainPassword, 10);

    return User.create({
      id: faker.string.uuid(),
      name: data?.name ?? faker.person.fullName(),
      email: data?.email ?? faker.internet.email(),
      passwordHash: hashedPassword,
      avatarUrl: data?.avatarUrl ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
      employees: [],
      deletedAt: null,
    });
  }
}
