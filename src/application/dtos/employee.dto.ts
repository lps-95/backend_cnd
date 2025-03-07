// src/application/dtos/employee.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CreateEmployeeSchema,
  UpdateEmployeeSchema,
} from '../schemas/employee.schema';
import { UserRole } from '@/domain/entities/employee.entity';

export class CreateEmployeeDTO implements CreateEmployeeSchema {
  @ApiProperty({
    example: 'user-uuid',
    description: 'ID do usuário a ser associado',
  })
  userId!: string;

  @ApiProperty({
    example: 'ADMIN',
    description: 'Papel do usuário na empresa',
  })
  role!: UserRole;
}

export class UpdateEmployeeDTO implements UpdateEmployeeSchema {
  @ApiPropertyOptional({
    example: 'EMPLOYEE',
    description: 'Novo papel do funcionário',
  })
  role?: UserRole;
}
