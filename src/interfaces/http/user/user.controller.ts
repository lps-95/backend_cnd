import { CreateUserDTO, UpdateUserDTO } from '@/application/dtos/user.dto';
import { CreateUserUseCase } from '@/application/use-cases/user/create-user.use-case';
import { DeleteUserUseCase } from '@/application/use-cases/user/delete-user.use-case';
import { GetUserProfileUseCase } from '@/application/use-cases/user/get-user-profile.use-case';
import { ListUsersUseCase } from '@/application/use-cases/user/list-users.use-case';
import { UpdateUserProfileUseCase } from '@/application/use-cases/user/update-user-profile.use-case';
import { UserAlreadyExistsExceptionsFilter } from '@/application/exceptions/filters/user-already-exists-exceptions.filter';
import type { UserRole } from '@/domain/entities/employee.entity';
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
  UseFilters,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    employees: { companyId: string; role: UserRole }[];
  };
}

@ApiTags('Users')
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
  @ApiBody({ type: CreateUserDTO })
  @UseFilters(UserAlreadyExistsExceptionsFilter)
  @ApiResponse({ status: 201, description: 'Usuário criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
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
  @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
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
  @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
  async getProfile(@Req() request: AuthenticatedRequest) {
    return this.getUserProfileUseCase.execute(request.user.id);
  }

  @Patch('profile')
  @UseGuards(AuthGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiOperation({ summary: 'Atualiza o perfil do usuário (exceto o e-mail)' })
  @ApiBody({ type: UpdateUserDTO })
  @ApiResponse({ status: 200, description: 'Perfil atualizado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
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
  @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
  async deleteUser(@Param('id') id: string) {
    return this.deleteUserUseCase.execute(id);
  }
}
