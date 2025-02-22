// src/application/dtos/company.dto.ts
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateCompanyDTO {
  @IsString()
  @IsNotEmpty({ message: 'O nome da empresa é obrigatório.' })
  @MinLength(3, { message: 'O nome deve ter pelo menos 3 caracteres.' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'O endereço é obrigatório.' })
  address!: string;
}

export class UpdateCompanyDTO {
  @IsString()
  @MinLength(3, { message: 'O nome deve ter pelo menos 3 caracteres.' })
  name?: string;

  @IsString()
  address?: string;
}
