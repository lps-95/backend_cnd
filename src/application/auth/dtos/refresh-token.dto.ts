// src/application/dtos/refresh-token.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RefreshTokenDTO {
  @ApiProperty({
    example: 'seu_refresh_token_aqui',
    description:
      'Refresh token para renovação do access token. Este token é utilizado para obter um novo access token.',
  })
  @IsString({ message: 'O refresh token deve ser uma string válida.' })
  refreshToken!: string;
}
