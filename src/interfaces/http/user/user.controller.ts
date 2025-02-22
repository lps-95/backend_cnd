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
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    // outros campos, se necessário
  };
}

@ApiTags('Usuários')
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
  @ApiOperation({ summary: 'Cria um novo usuário' })
  @ApiResponse({ status: 201, description: 'Usuário criado com sucesso.' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async createUser(@Body() data: CreateUserDTO) {
    return this.createUserUseCase.execute(data);
  }

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Lista todos os usuários' })
  @ApiResponse({
    status: 200,
    description: 'Lista de usuários retornada com sucesso.',
  })
  async listUsers() {
    return this.listUsersUseCase.execute();
  }

  @Get('profile')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Obtém o perfil do usuário logado' })
  @ApiResponse({
    status: 200,
    description: 'Perfil do usuário retornado com sucesso.',
  })
  async getProfile(@Req() request: AuthenticatedRequest) {
    return this.getUserProfileUseCase.execute(request.user.id);
  }

  @Patch('profile')
  @UseGuards(AuthGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiOperation({ summary: 'Atualiza o perfil do usuário (exceto o e-mail)' })
  @ApiResponse({ status: 200, description: 'Perfil atualizado com sucesso.' })
  async updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() data: UpdateUserDTO,
  ) {
    return this.updateUserProfileUseCase.execute(request.user.id, data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Remove (soft delete) um usuário' })
  @ApiResponse({ status: 200, description: 'Usuário removido com sucesso.' })
  async deleteUser(@Param('id') id: string) {
    return this.deleteUserUseCase.execute(id);
  }
}
