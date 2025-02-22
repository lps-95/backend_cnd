// src/interfaces/http/user/users.controller.ts
import { CreateUserDTO, UpdateUserDTO } from '@/application/dtos/user.dto';
import { CreateUserUseCase } from '@/application/use-cases/user/create-user.use-case';
import { DeleteUserUseCase } from '@/application/use-cases/user/delete-user.use-case';
import { GetUserProfileUseCase } from '@/application/use-cases/user/get-user-profile.use-case';
import { ListUsersUseCase } from '@/application/use-cases/user/list-users.use-case';
import { UpdateUserProfileUseCase } from '@/application/use-cases/user/update-user-profile.use-case';
import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    // outros campos, se necessário
  };
}

@Controller('users')
export class UsersController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserProfileUseCase: UpdateUserProfileUseCase,
    private readonly getUserProfileUseCase: GetUserProfileUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  @Post()
  @UsePipes(new ValidationPipe({ transform: true }))
  async createUser(@Body() data: CreateUserDTO) {
    return this.createUserUseCase.execute(data);
  }

  @Get()
  @UseGuards(AuthGuard)
  async listUsers() {
    return this.listUsersUseCase.execute();
  }

  @Get('profile')
  @UseGuards(AuthGuard)
  async getProfile(@Req() request: AuthenticatedRequest) {
    return this.getUserProfileUseCase.execute(request.user.id);
  }

  @Patch('profile')
  @UseGuards(AuthGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() data: UpdateUserDTO,
  ) {
    return this.updateUserProfileUseCase.execute(request.user.id, data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteUser(@Param('id') id: string) {
    return this.deleteUserUseCase.execute(id);
  }
}
