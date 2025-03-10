/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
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
    const companyData = await this.prisma.company.findFirst({
      where: { slug, deleted_at: null },
    });

    return companyData ? this.fromPrisma(companyData) : null;
  }

  async findAll(): Promise<Company[]> {
    const companies = await this.prisma.company.findMany({
      where: { deleted_at: null },
    });

    return companies.map((companyData) => this.fromPrisma(companyData));
  }

  async save(company: Company): Promise<Company> {
    const updatedCompany = await this.prisma.company.update({
      where: { id: company.id },
      data: {
        name: company.name,
        fantasyName: company.fantasyName,
        cnpj: company.cnpj.value,
        address: company.address,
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
        address: data.address,
        slug: data.name.toLowerCase().replace(/\s+/g, '-'),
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
        cnpj: data.cnpj ? data.cnpj : undefined,
        address: data.address,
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

  /**
   * Converte os dados do Prisma para a entidade `Company`.
   * Isso resolve os problemas de tipagem e nomes de campos.
   */
  private fromPrisma(companyData: any): Company {
    return Company.create({
      id: companyData.id,
      name: companyData.name,
      fantasyName: companyData.fantasyName,
      cnpj: CNPJ.create(companyData.cnpj), // Alterado para o método `create()`
      address: companyData.address,
      createdAt: companyData.created_at, // Ajuste para os nomes corretos
      updatedAt: companyData.updated_at,
      deletedAt: companyData.deleted_at,
    });
  }
}
