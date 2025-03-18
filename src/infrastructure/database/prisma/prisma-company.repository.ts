import type {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/company/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { CNPJ } from '@/domain/value-objects/cnpj.vo';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PrismaCompanyRepository implements ICompanyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByCnpj(cnpj: string): Promise<Company | null> {
    const companyData = await this.prisma.company.findFirst({
      where: { cnpj, deleted_at: null },
    });
    return companyData ? this.fromPrisma(companyData) : null;
  }

  async findById(id: string): Promise<Company | null> {
    const companyData = await this.prisma.company.findUnique({
      where: { id, deleted_at: null },
    });
    return companyData ? this.fromPrisma(companyData) : null;
  }

  async findBySlug(slug: string): Promise<Company | null> {
    // ⚠️ O erro ocorre porque `slug` não está no schema. Certifique-se de adicioná-lo no `schema.prisma`
    const companyData = await this.prisma.company.findFirst({
      where: { slug, deleted_at: null } as any, // 👈 Cast para evitar erro de tipagem
    });
    return companyData ? this.fromPrisma(companyData) : null;
  }

  async findAll(): Promise<Company[]> {
    const companies = await this.prisma.company.findMany({
      where: { deleted_at: null },
    });
    return companies.map((data) => this.fromPrisma(data));
  }

  async save(company: Company): Promise<Company> {
    const updatedCompany = await this.prisma.company.update({
      where: { id: company.id },
      data: {
        name: company.name,
        fantasyName: company.fantasyName,
        cnpj: company.cnpj.value,
        address: company.address as any, // 👈 Tratando `address` como JSON
        updated_at: new Date(),
      },
    });
    return this.fromPrisma(updatedCompany);
  }

  async create(data: CreateCompanyDTO): Promise<Company> {
    const createdCompany = await this.prisma.company.create({
      data: {
        name: data.name,
        fantasyName: data.fantasyName,
        cnpj: data.cnpj,
        address: {
          rua: data.address.rua,
          numero: data.address.numero,
          bairro: data.address.bairro,
          cidade: data.address.cidade,
          estado: data.address.estado,
          cep: data.address.cep,
        } as any, // 👈 Necessário para o Prisma aceitar JSON
        email: data.email,
        phone: data.phone,
        slug: data.slug,
        website: data.website,
        main_activity: data.main_activity,
        founded_at: data.founded_at ? new Date(data.founded_at) : null,
        representative: data.representative,
        status: 'ACTIVE',
        created_at: new Date(),
        updated_at: new Date(),
      },
    });

    return this.fromPrisma(createdCompany);
  }

  async update(companyId: string, data: UpdateCompanyDTO): Promise<Company> {
    const updatedCompany = await this.prisma.company.update({
      where: { id: companyId },
      data: {
        name: data.name,
        fantasyName: data.fantasyName,
        cnpj: data.cnpj,
        address: data.address
          ? ({
              rua: data.address.rua ?? undefined,
              numero: data.address.numero ?? undefined,
              bairro: data.address.bairro ?? undefined,
              cidade: data.address.cidade ?? undefined,
              estado: data.address.estado ?? undefined,
              cep: data.address.cep ?? undefined,
            } as any)
          : undefined, // 👈 Agora `address` é tratado como JSON
        email: data.email,
        phone: data.phone,
        website: data.website,
        main_activity: data.main_activity,
        founded_at: data.founded_at ? new Date(data.founded_at) : undefined,
        representative: data.representative,
        status: data.status,
        updated_at: new Date(),
      },
    });

    return this.fromPrisma(updatedCompany);
  }

  async delete(companyId: string): Promise<Company> {
    const company = await this.findById(companyId);
    if (!company) throw new Error('Empresa não encontrada.');
    const deletedCompany = await this.prisma.company.update({
      where: { id: companyId },
      data: { deleted_at: new Date() },
    });
    return this.fromPrisma(deletedCompany);
  }

  private fromPrisma(companyData: any): Company {
    return Company.create({
      id: companyData.id,
      name: companyData.name,
      fantasyName: companyData.fantasyName,
      cnpj: CNPJ.create(companyData.cnpj),
      address: companyData.address as any, // 👈 Garantindo que `address` será tratado como JSON
      createdAt: companyData.created_at,
      updatedAt: companyData.updated_at,
      deletedAt: companyData.deleted_at,
    });
  }
}
