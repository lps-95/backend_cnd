import { CreateUserUseCase } from '@/application/use-cases/user/create-user.use-case';
import { DeleteUserUseCase } from '@/application/use-cases/user/delete-user.use-case';
import { GetUserProfileUseCase } from '@/application/use-cases/user/get-user-profile.use-case';
import { ListUsersUseCase } from '@/application/use-cases/user/list-users.use-case';
import { UpdateUserProfileUseCase } from '@/application/use-cases/user/update-user-profile.use-case';
import { PasswordService } from '@/domain/services/password.service';
import { UserCreationService } from '@/domain/services/user-creation.service';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { InfraModule } from '@/infrastructure/database/infra.modules';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { PrismaUserRepository } from '@/infrastructure/database/prisma/prisma-user.repository';
import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import { AuthModule } from '@/infrastructure/modules/auth/auth.module';
import { UsersController } from '@/interfaces/http/user/user.controller';
import { Module, forwardRef } from '@nestjs/common';
import { UsersService } from '../../services/user.service';

@Module({
  imports: [InfraModule, forwardRef(() => AuthModule)],
  controllers: [UsersController],
  providers: [
    UsersService,
    AuthGuard,
    GetUserProfileUseCase,
    CreateUserUseCase,
    UpdateUserProfileUseCase,
    UserDomainService,
    DeleteUserUseCase,
    UserCreationService,
    PasswordService,
    PrismaService,
    ListUsersUseCase,

    {
      provide: 'USER_REPOSITORY',
      useClass: PrismaUserRepository, // Fornece PrismaUserRepository como IUserRepository
    },
  ],

  exports: [
    UsersService,
    GetUserProfileUseCase,
    CreateUserUseCase,
    UpdateUserProfileUseCase,
    UserDomainService,
    DeleteUserUseCase,
    UserCreationService,
    ListUsersUseCase,
    PasswordService,
    'USER_REPOSITORY',
  ],
})
export class UsersModule {}
