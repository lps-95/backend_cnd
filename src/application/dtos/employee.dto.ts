// src/application/dtos/employee.dto.ts
import { UserRole } from '@/domain/entities/employee.entity'; // ou defina seu próprio enum
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateEmployeeDTO {
  @ApiProperty({
    example: 'user-123',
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
    example: 'ADMIN',
    description: 'Novo papel do funcionário na empresa',
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
