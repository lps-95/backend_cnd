import { InfraModule } from '@/infrastructure/database/infra.modules';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { PrismaUserRepository } from '@/infrastructure/database/prisma/prisma-user.repository';
import { AuthModule } from '@/infrastructure/modules/auth/auth.module';
import { Module, forwardRef } from '@nestjs/common';

// Controllers
import { UsersController } from '@/interfaces/http/user/user.controller';

// Application Layer (Use Cases)
import { CreateUserUseCase } from '@/application/user/use-cases/create-user.use-case';
import { DeleteUserUseCase } from '@/application/user/use-cases/delete-user.use-case';
import { GetUserProfileUseCase } from '@/application/user/use-cases/get-user-profile.use-case';
import { ListUsersUseCase } from '@/application/user/use-cases/list-users.use-case';
import { UpdateUserProfileUseCase } from '@/application/user/use-cases/update-user-profile.use-case';

// Domain Services
import { PasswordService } from '@/domain/services/password.service';
import { UserCreationService } from '@/domain/services/user-creation.service';
import { UserDomainService } from '@/domain/services/user-domain.service';

// Infrastructure Services
import { AuthGuard } from '@/infrastructure/auth/guards/auth.guard';
import { UsersService } from '@/infrastructure/services/user.service';

@Module({
  imports: [InfraModule, forwardRef(() => AuthModule)],
  controllers: [UsersController],
  providers: [
    PrismaService,

    // Repository
    {
      provide: 'USER_REPOSITORY',
      useClass: PrismaUserRepository,
    },

    // ✅ Correção: Registrar UserCreationService como uma interface e fornecer a implementação UserDomainService
    {
      provide: UserCreationService,
      useClass: UserDomainService,
    },

    UserDomainService,
    PasswordService,

    // Infrastructure Services
    UsersService,
    AuthGuard,

    // Application Layer (Use Cases)
    CreateUserUseCase,
    GetUserProfileUseCase,
    UpdateUserProfileUseCase,
    DeleteUserUseCase,
    ListUsersUseCase,
  ],
  exports: [
    UsersService,
    { provide: UserCreationService, useClass: UserDomainService }, // ✅ Garantir que seja exportado corretamente
    UserDomainService,
    PasswordService,
    CreateUserUseCase,
    GetUserProfileUseCase,
    UpdateUserProfileUseCase,
    DeleteUserUseCase,
    ListUsersUseCase,
    'USER_REPOSITORY',
  ],
})
export class UsersModule {}
