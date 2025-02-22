// src/application/dtos/employee.dto.ts
import { UserRole } from '@/domain/entities/employee.entity';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class AddEmployeeDTO {
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsEnum(UserRole, { message: 'Papel inválido.' })
  role!: UserRole;
}

export class UpdateEmployeeDTO {
  @IsEnum(UserRole, { message: 'Papel inválido.' })
  role?: UserRole;
}
