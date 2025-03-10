// src/application/use-cases/user/update-user-profile.use-case.ts
import { UpdateUserDTO } from '@/application/user/dtos/user.dto';
import { UsersService } from '@/infrastructure/services/user.service';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

@Injectable()
export class UpdateUserProfileUseCase {
  constructor(
    @Inject(UsersService)
    private readonly usersService: UsersService,
  ) {}

  async execute(userId: string, data: UpdateUserDTO) {
    // Impede atualização do email se for informado
    if (data.email) {
      throw new BadRequestException('Não é permitido atualizar o email.');
    }

    const updatedUser = await this.usersService.updateUser(userId, data);
    if (!updatedUser) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    return updatedUser;
  }
}
