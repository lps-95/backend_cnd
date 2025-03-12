import { UserRole } from '@/domain/entities/employee.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsUUID } from 'class-validator';
import {
  CreateEmployeeSchema,
  UpdateEmployeeSchema,
} from '../schemas/employee.schema';

export class CreateEmployeeDTO implements CreateEmployeeSchema {
  @ApiProperty({
    example: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    description: 'ID do usuário a ser associado como empregado',
  })
  @IsUUID()
  userId!: string;

  @ApiProperty({
    example: 'EMPLOYEE',
    description: 'Papel que o usuário terá na empresa (EMPLOYEE ou ADMIN)',
  })
  @IsEnum(UserRole, { message: 'Papel inválido. Use ADMIN ou EMPLOYEE.' })
  role!: UserRole;
}

export class UpdateEmployeeDTO implements UpdateEmployeeSchema {
  @ApiPropertyOptional({
    example: 'EMPLOYEE',
    description: 'Novo papel do funcionário',
  })
  @IsEnum(UserRole, { message: 'Papel inválido. Use ADMIN ou EMPLOYEE.' })
  role?: UserRole;
}
