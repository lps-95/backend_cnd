import { UserRole } from '@/domain/entities/employee.entity';
import type { User } from '@/domain/entities/user.entity';
import { Roles } from '@/infrastructure/auth/decorators/role.decorator';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { PoliciesGuard } from '@/infrastructure/auth/guards/policies.guard';
import { OrganService } from '@/infrastructure/services/organ.service';
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

interface CustomRequest extends Request {
  user: User; // or you can specify the type of user if you know it
}

@ApiTags('Organs')
@ApiBearerAuth()
@Controller('organs')
@UseGuards(JwtAuthGuard, PoliciesGuard) // 🛡️ Restringe a usuários autenticados
export class OrganController {
  constructor(private readonly organService: OrganService) {}

  @Get()
  @Roles(UserRole.ADMIN) // 🔒 Apenas ADMIN pode acessar
  @ApiOperation({
    summary: 'Lista e busca órgãos públicos',
    description: 'Permite filtrar órgãos por nome, estado ou cidade.',
  })
  @ApiQuery({ name: 'name', required: false, description: 'Nome do órgão' })
  @ApiQuery({ name: 'state', required: false, description: 'Estado do órgão' })
  @ApiQuery({ name: 'city', required: false, description: 'Cidade do órgão' })
  @ApiResponse({
    status: 200,
    description: 'Lista de órgãos retornada com sucesso.',
  })
  async findOrgans(
    @Query() query: { name?: string; state?: string; city?: string },
  ) {
    return this.organService.getOrgansByFilters(query);
  }

  @Get('test')
  @UseGuards(JwtAuthGuard)
  test(@Req() req: CustomRequest) {
    console.log('🔎 Test - request.user:', req.user);
    return req.user;
  }
}
