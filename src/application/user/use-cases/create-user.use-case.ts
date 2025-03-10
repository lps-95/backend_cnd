// create-user.use-case.ts
import { CreateUserDTO } from '@/application/user/dtos/user.dto';
import { UserCreationService } from '@/domain/services/user-creation.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CreateUserUseCase {
  constructor(private readonly userCreationService: UserCreationService) {}

  async execute(dto: CreateUserDTO) {
    return this.userCreationService.createUser(dto);
  }
}
