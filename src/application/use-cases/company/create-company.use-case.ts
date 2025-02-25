import { CreateCompanyDTO } from '@/application/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { UserRole } from '@/domain/entities/employee.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { EmployeeService } from '@/infrastructure/services/employee.service';
import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

@Injectable()
export class CreateCompanyUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
    private readonly employeeService: EmployeeService,
  ) {}

  async execute(
    data: CreateCompanyDTO,
    creatorUserId: string,
  ): Promise<Company> {
    // Verifica se já existe empresa com o mesmo nome ou slug
    const existingCompany = await this.companyRepository.findBySlug(
      data.name.toLowerCase().replace(/\s+/g, '-'),
    );
    if (existingCompany) {
      throw new ConflictException('Empresa com esse nome já existe.');
    }

    // Cria a empresa
    const company = await this.companyRepository.create(data);

    try {
      // Associa o usuário criador à empresa como ADMIN
      await this.employeeService.addUserToCompany(
        creatorUserId,
        company.id,
        UserRole.ADMIN,
      );
    } catch (error) {
      // Caso a associação falhe, você pode optar por desfazer a criação da empresa
      // ou lançar um erro para o cliente, conforme sua estratégia de rollback.
      console.error('Erro ao associar usuário à empresa:', error);
      throw new InternalServerErrorException(
        'Erro ao associar usuário à empresa.',
      );
    }

    return company;
  }
}
