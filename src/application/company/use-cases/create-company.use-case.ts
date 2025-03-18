import { Company } from '@/domain/entities/company.entity';
import { UserRole } from '@/domain/entities/employee.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { CNPJ } from '@/domain/value-objects/cnpj.vo';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import type { CreateCompanyDTO } from '../dtos/company.dto';

@Injectable()
export class CreateCompanyUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

  async execute(
    data: CreateCompanyDTO,
    creatorUserId: string,
  ): Promise<Company> {
    if (!data.name.trim()) {
      throw new BadRequestException('Nome da empresa é obrigatório.');
    }
    if (!data.fantasyName.trim()) {
      throw new BadRequestException('Nome fantasia é obrigatório.');
    }
    if (!data.cnpj.trim()) {
      throw new BadRequestException('CNPJ é obrigatório.');
    }
    if (!data.address.rua.trim() || !data.address.numero.trim()) {
      throw new BadRequestException('Endereço completo é obrigatório.');
    }
    if (!data.address.cidade.trim() || !data.address.estado.trim()) {
      throw new BadRequestException('Cidade e estado são obrigatórios.');
    }
    if (!data.address.cep.trim()) {
      throw new BadRequestException('CEP é obrigatório.');
    }

    const rawCnpj = data.cnpj.replace(/\D/g, ''); // Remove tudo que não for número

    let cnpjValue: string;
    try {
      cnpjValue = CNPJ.create(rawCnpj).value;
    } catch (error) {
      throw new BadRequestException('CNPJ inválido.');
    }

    const slug = data.name.toLowerCase().replace(/\s+/g, '-');
    const existingCompany = await this.companyRepository.findBySlug(slug);
    if (existingCompany) {
      throw new ConflictException('Empresa já cadastrada.');
    }

    const company = await this.companyRepository.create({
      ...data,
      cnpj: cnpjValue,
      address: data.address,
      status: 'ACTIVE',
    });
    // 🔥 Salva endereço no formato correto

    console.log(`✅ Empresa criada com ID: ${company.id}`);

    try {
      await this.employeeRepository.addUserToCompany(
        creatorUserId,
        company.id,
        UserRole.ADMIN,
      );

      console.log(
        `✅ Usuário ${creatorUserId} associado à empresa ${company.id} como ADMIN.`,
      );
    } catch (error) {
      console.error('❌ Erro ao associar usuário à empresa:', error);
      throw new InternalServerErrorException(
        'Erro ao associar usuário à empresa.',
      );
    }

    return company;
  }
}
