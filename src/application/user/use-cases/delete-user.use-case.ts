import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

@Injectable()
export class DeleteUserUseCase {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string): Promise<User> {
    try {
      // Verifica se o usuário existe
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new NotFoundException('Usuário não encontrado.');
      }
      // Chama o método delete (soft delete)
      const deletedUser = await this.userRepository.delete(userId);
      if (!deletedUser) {
        throw new InternalServerErrorException('Failed to delete user');
      }
      return deletedUser;
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
      throw new InternalServerErrorException('Failed to delete user');
    }
  }
}
