import type { JwtPayload } from '@/domain/interfaces/user.interface';
// Certifique-se de ter esse repositório
import { IUserRepository } from '@/domain/repositories/user.repository';
import { UserDomainService } from '@/domain/services/user-domain.service';
import type { PrismaCompanyRepository } from '@/infrastructure/database/prisma/prisma-company.repository';
import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InvalidCredentialsException } from '../exceptions/invalid-credentials.exception';

@Injectable()
export class LoginUserUseCase {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly userDomainService: UserDomainService,
    private readonly jwtService: JwtService,
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: PrismaCompanyRepository, // injetado para buscar company info
  ) {}

  async execute(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    console.log('🔍 Buscando usuário com e-mail:', email);

    const user = await this.userRepository.findByEmail(email.toLowerCase());

    console.log('🟢 Usuário encontrado:', user);

    if (!user) {
      console.log('❌ Usuário não existe no banco');
      throw new InvalidCredentialsException();
    }

    console.log('🔐 Comparando senha...');

    const isPasswordValid = await this.userDomainService.validatePassword(
      user,
      password,
    );

    console.log('🔑 Senha válida?', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ Senha incorreta');
      throw new InvalidCredentialsException();
    }

    // Aqui vamos montar o payload completo para incluir os dados da company
    const employeesWithCompanyInfo = await Promise.all(
      user.employees!.map(async (emp) => {
        const company = await this.companyRepository.findById(emp.companyId);
        return {
          companyId: emp.companyId,
          role: emp.role,
          company: company
            ? {
                ...company.toJSON(),
                address: `${company.address.rua}, ${company.address.numero}, ${company.address.bairro}, ${company.address.cidade} - ${company.address.estado}, CEP: ${company.address.cep}`,
              }
            : undefined,
        };
      }),
    );

    const payload: JwtPayload = {
      email: user.email,
      sub: user.id,
      employees: employeesWithCompanyInfo,
    };

    console.log('🛠 Payload antes da geração do token:', payload);
    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET || 'meu_segredo_super_seguro',
      expiresIn: '1h',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET || 'meu_segredo_super_seguro',
      expiresIn: '7d',
    });

    console.log('✅ Tokens gerados:', { accessToken, refreshToken });

    return { accessToken, refreshToken };
  }
}
