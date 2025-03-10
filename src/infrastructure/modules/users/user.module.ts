/* eslint-disable linebreak-style */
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
import { UsersService } from '@/infrastructure/services/user.service';
import { UsersController } from '@/interfaces/http/user/user.controller';
import { Module, forwardRef } from '@nestjs/common';

@Module({
  imports: [InfraModule, forwardRef(() => AuthModule)],
  controllers: [UsersController],
  providers: [
    UsersService,
    AuthGuard,
    PrismaService,
    {
      provide: 'USER_REPOSITORY',
      useClass: PrismaUserRepository,
    },
    GetUserProfileUseCase,
    CreateUserUseCase,
    UpdateUserProfileUseCase,
    DeleteUserUseCase,
    ListUsersUseCase,
    UserDomainService,
    UserCreationService,
    PasswordService,
  ],
  exports: [
    UsersService,
    GetUserProfileUseCase,
    CreateUserUseCase,
    UpdateUserProfileUseCase,
    DeleteUserUseCase,
    ListUsersUseCase,
    UserDomainService,
    UserCreationService,
    PasswordService,
    'USER_REPOSITORY',
  ],
})
export class UsersModule {}
