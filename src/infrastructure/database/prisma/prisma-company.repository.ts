// src/infrastructure/database/prisma/prisma-company.repository.ts
import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

type PrismaCompany = {
  id: string;
  name: string;
  address: string;
  slug: string;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
  cpf_cnpj: string;
};

@Injectable()
export class PrismaCompanyRepository implements ICompanyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCompanyDTO): Promise<Company> {
    const slug = data.name.toLowerCase().replace(/\s+/g, '-');
    const createdCompany = (await this.prisma.company.create({
      data: {
        name: data.name,
        address: data.address,
        slug,
        cpf_cnpj: data.cpfCnpj,
      },
    })) as PrismaCompany;

    // Ordem: id, name, address, cpfCnpj, slug, createdAt, updatedAt, deletedAt
    return Company.create(
      createdCompany.id,
      createdCompany.name,
      createdCompany.address,
      createdCompany.cpf_cnpj,
      createdCompany.slug,
      createdCompany.created_at,
      createdCompany.updated_at,
      createdCompany.deleted_at,
    );
  }

  async findById(id: string): Promise<Company | null> {
    const company = (await this.prisma.company.findUnique({
      where: { id },
    })) as PrismaCompany | null;
    if (!company) return null;
    return Company.create(
      company.id,
      company.name,
      company.address,
      company.cpf_cnpj,
      company.slug,
      company.created_at,
      company.updated_at,
      company.deleted_at,
    );
  }

  async findByUserId(userId: string): Promise<Company[]> {
    const companies = (await this.prisma.company.findMany({
      where: {
        employees: {
          some: { user_id: userId },
        },
      },
    })) as PrismaCompany[];
    return companies.map((company) =>
      Company.create(
        company.id,
        company.name,
        company.address,
        company.cpf_cnpj,
        company.slug,
        company.created_at,
        company.updated_at,
        company.deleted_at,
      ),
    );
  }

  async findBySlug(slug: string): Promise<Company | null> {
    const company = (await this.prisma.company.findUnique({
      where: { slug },
    })) as PrismaCompany | null;
    if (!company) return null;
    return Company.create(
      company.id,
      company.name,
      company.address,
      company.cpf_cnpj,
      company.slug,
      company.created_at,
      company.updated_at,
      company.deleted_at,
    );
  }

  async findAll(): Promise<Company[]> {
    const companies = (await this.prisma.company.findMany({
      where: { deleted_at: null },
    })) as PrismaCompany[];
    return companies.map((company) =>
      Company.create(
        company.id,
        company.name,
        company.address,
        company.cpf_cnpj,
        company.slug,
        company.created_at,
        company.updated_at,
        company.deleted_at,
      ),
    );
  }

  async update(companyId: string, data: UpdateCompanyDTO): Promise<Company> {
    const updatedCompany = (await this.prisma.company.update({
      where: { id: companyId },
      data: {
        name: data.name,
        address: data.address,
        cpf_cnpj: data.cpfCnpj,
      },
    })) as PrismaCompany;
    return Company.create(
      updatedCompany.id,
      updatedCompany.name,
      updatedCompany.address,
      updatedCompany.cpf_cnpj,
      updatedCompany.slug,
      updatedCompany.created_at,
      updatedCompany.updated_at,
      updatedCompany.deleted_at,
    );
  }

  async delete(companyId: string): Promise<Company> {
    const deletedCompany = (await this.prisma.company.update({
      where: { id: companyId },
      data: { deleted_at: new Date() },
    })) as PrismaCompany;
    return Company.create(
      deletedCompany.id,
      deletedCompany.name,
      deletedCompany.address,
      deletedCompany.cpf_cnpj,
      deletedCompany.slug,
      deletedCompany.created_at,
      deletedCompany.updated_at,
      deletedCompany.deleted_at,
    );
  }
}
