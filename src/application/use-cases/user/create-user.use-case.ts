import { CreateUserDTO } from '@/application/dtos/user.dto';

import { User } from '@/domain/entities/user.entity';
import { UserCreationService } from '@/domain/services/user-creation.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CreateUserUseCase {
  constructor(private readonly userCreationService: UserCreationService) {}

  async execute(data: CreateUserDTO): Promise<User> {
    return this.userCreationService.createUser(data);
  }
}
