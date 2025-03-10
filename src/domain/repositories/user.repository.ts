import { CreateUserDTO } from '@/application/user/dtos/user.dto';
import { User } from '@/domain/entities/user.entity';

export interface IUserReadRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findAll(): Promise<User[]>;
}

export interface IUserWriteRepository {
  save(user: User): Promise<User>;
  create(data: CreateUserDTO): Promise<User>;
  update(userId: string, data: Partial<User>): Promise<User>;
  delete(userId: string): Promise<User>;
}

export interface IUserRepository
  extends IUserReadRepository,
    IUserWriteRepository {}
