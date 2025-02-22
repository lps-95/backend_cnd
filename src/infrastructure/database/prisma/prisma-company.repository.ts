// src/infrastructure/database/prisma/prisma-company.repository.ts
import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PrismaCompanyRepository implements ICompanyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCompanyDTO): Promise<Company> {
    // Gere o slug a partir do nome (exemplo simples)
    const slug = data.name.toLowerCase().replace(/\s+/g, '-');
    const createdCompany = await this.prisma.company.create({
      data: {
        name: data.name,
        address: data.address,
        slug: slug,
        // deleted_at será null por padrão
      },
    });
    return Company.create(
      createdCompany.name,
      createdCompany.address,
      createdCompany.slug,
      createdCompany.id,
      createdCompany.created_at,
      createdCompany.updated_at,
      createdCompany.deleted_at,
    );
  }

  async findById(id: string): Promise<Company | null> {
    const company = await this.prisma.company.findUnique({
      where: { id },
    });
    if (!company) return null;
    return Company.create(
      company.name,
      company.address,
      company.slug,
      company.id,
      company.created_at,
      company.updated_at,
      company.deleted_at,
    );
  }

  async findBySlug(slug: string): Promise<Company | null> {
    const company = await this.prisma.company.findUnique({
      where: { slug },
    });
    if (!company) return null;
    return Company.create(
      company.name,
      company.address,
      company.slug,
      company.id,
      company.created_at,
      company.updated_at,
      company.deleted_at,
    );
  }

  async findAll(): Promise<Company[]> {
    const companies = await this.prisma.company.findMany({
      where: { deleted_at: null },
    });
    return companies.map((company) =>
      Company.create(
        company.name,
        company.address,
        company.slug,
        company.id,
        company.created_at,
        company.updated_at,
        company.deleted_at,
      ),
    );
  }

  async update(companyId: string, data: UpdateCompanyDTO): Promise<Company> {
    const updatedCompany = await this.prisma.company.update({
      where: { id: companyId },
      data: {
        name: data.name,
        address: data.address,
      },
    });
    return Company.create(
      updatedCompany.name,
      updatedCompany.address,
      updatedCompany.slug,
      updatedCompany.id,
      updatedCompany.created_at,
      updatedCompany.updated_at,
      updatedCompany.deleted_at,
    );
  }

  async delete(companyId: string): Promise<Company> {
    // Soft delete: atualiza o campo deleted_at para a data atual
    const deletedCompany = await this.prisma.company.update({
      where: { id: companyId },
      data: { deleted_at: new Date() },
    });
    return Company.create(
      deletedCompany.name,
      deletedCompany.address,
      deletedCompany.slug,
      deletedCompany.id,
      deletedCompany.created_at,
      deletedCompany.updated_at,
      deletedCompany.deleted_at,
    );
  }
}
