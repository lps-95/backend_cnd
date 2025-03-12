// src/interfaces/http/organ/organ.controller.ts
import { RolesGuard } from '@/infrastructure/auth/decorators/roles.guard';
import { AuthGuard } from '@/infrastructure/auth/guards/auth.guard';

import { OrganService } from '@/infrastructure/services/organ.service';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Órgans')
@ApiBearerAuth()
@Controller('organs')
@UseGuards(AuthGuard, RolesGuard)
export class OrganController {
  constructor(private readonly organService: OrganService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista e busca órgãos públicos',
    description: 'Permite filtrar órgãos por nome, estado ou cidade.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de órgãos retornada com sucesso.',
  })
  async findOrgans(
    @Query() query: { name?: string; state?: string; city?: string },
  ) {
    return this.organService.search(query);
  }
}
