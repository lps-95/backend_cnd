import { CreateUserDTO } from '@/application/dtos/user.interface';
import { User } from '@/domain/entities/user.entity';
import { faker } from '@faker-js/faker';
import { hash } from 'bcryptjs';

// In UserFactory.ts

export class UserFactory {
  static createUser(): User {
    return {
      id: faker.string.uuid(),
      name: 'John Doe',
      email: 'john.doe@example.com',
      passwordHash: 'password123', // or hash the password like in createUserWithHash
      avatarUrl: 'https://example.com/avatar.jpg',
      createdAt: new Date(),
      updatedAt: new Date(),
      employees: [],
      comparePassword: (password: string) => password === 'password123',
    };
  }

  static async createUserWithHash(
    data?: Partial<CreateUserDTO>,
  ): Promise<User> {
    const plainPassword = data?.password ?? 'password123';
    const hashedPassword = await hash(plainPassword, 10);

    return {
      id: faker.string.uuid(),
      name: data?.name ?? faker.person.fullName(),
      email: data?.email ?? faker.internet.email(),
      passwordHash: hashedPassword,
      avatarUrl: data?.avatarUrl ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
      employees: [],
      comparePassword: (password: string) => password === plainPassword,
    };
  }
}
