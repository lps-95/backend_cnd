// user-creation.service.ts
import { CreateUserDTO } from '@/application/user/dtos/user.dto';
import { User } from '@/domain/entities/user.entity';

export abstract class UserCreationService {
  abstract createUser(dto: CreateUserDTO): Promise<User>;
}

