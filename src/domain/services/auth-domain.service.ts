import { User } from '../entities/user.entity';

export abstract class AuthDomainService {
  abstract validateUser(email: string, password: string): Promise<User>;
  abstract loginUser(user: User): Promise<{ token: string }>;
}

