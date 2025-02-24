// src/application/dtos/employee.dto.ts
import { UserRole } from '@/domain/entities/employee.entity'; // ou de '@prisma/client'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateEmployeeDTO {
  @ApiProperty({
    example: 'user-uuid',
    description: 'ID do usuário a ser associado',
  })
  @IsString()
  userId!: string;

  @ApiProperty({ example: 'ADMIN', description: 'Papel do usuário na empresa' })
  @IsEnum(UserRole)
  role!: UserRole;
}

export class UpdateEmployeeDTO {
  @ApiPropertyOptional({
    example: 'EMPLOYEE',
    description: 'Novo papel do funcionário',
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
