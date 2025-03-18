import { CreateUserDTO, UpdateUserDTO } from '@/application/user/dtos/user.dto';
import {
  createUserSchema,
  updateUserSchema,
} from '@/application/user/schemas/user.schema';
import { CreateUserUseCase } from '@/application/user/use-cases/create-user.use-case';
import { DeleteUserUseCase } from '@/application/user/use-cases/delete-user.use-case';
import { GetUserProfileUseCase } from '@/application/user/use-cases/get-user-profile.use-case';
import { ListUsersUseCase } from '@/application/user/use-cases/list-users.use-case';
import { UpdateUserProfileUseCase } from '@/application/user/use-cases/update-user-profile.use-case';
import { UserAlreadyExistsFilter } from '@/common/filters/user-already-exists-exceptions.filter';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { Public } from '@/infrastructure/auth/decorators/public.decorator';

import { AuthGuard } from '@/infrastructure/auth/guards/auth.guard';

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
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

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
  @Public()
  @ApiOperation({ summary: 'Cria um novo usuário' })
  @ApiBody({ type: CreateUserDTO })
  @UseFilters(UserAlreadyExistsFilter)
  @ApiResponse({ status: 201, description: 'Usuário criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
  @UsePipes(new ZodValidationPipe(createUserSchema))
  async createUser(@Body() data: CreateUserDTO) {
    console.log('Dados Recebidos:', data);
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
  async getProfile(@Req() req) {
    return this.getUserProfileUseCase.execute(req.user.id);
  }

  @Patch('profile')
  @UseGuards(AuthGuard)
  @UsePipes(new ZodValidationPipe(updateUserSchema))
  @ApiOperation({ summary: 'Atualiza o perfil do usuário (exceto o e-mail)' })
  @ApiBody({ type: UpdateUserDTO })
  @ApiResponse({ status: 200, description: 'Perfil atualizado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
  async updateProfile(@Req() req, @Body() data: UpdateUserDTO) {
    return this.updateUserProfileUseCase.execute(req.user.id, data);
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
