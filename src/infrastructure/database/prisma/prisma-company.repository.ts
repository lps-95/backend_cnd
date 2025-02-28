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
  cnpj: string; // Alterado para 'cnpj'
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
        cnpj: data.cpfCnpj, // Alterado para 'cnpj'
      },
    })) as PrismaCompany;

    return Company.create(
      createdCompany.id,
      createdCompany.name,
      createdCompany.address,
      createdCompany.cnpj, // Alterado para 'cnpj'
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
      company.cnpj, // Alterado para 'cnpj'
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
        company.cnpj, // Alterado para 'cnpj'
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
      company.cnpj, // Alterado para 'cnpj'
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
        company.cnpj, // Alterado para 'cnpj'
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
        cnpj: data.cpfCnpj, // Alterado para 'cnpj'
      },
    })) as PrismaCompany;
    return Company.create(
      updatedCompany.id,
      updatedCompany.name,
      updatedCompany.address,
      updatedCompany.cnpj, // Alterado para 'cnpj'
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
      deletedCompany.cnpj, // Alterado para 'cnpj'
      deletedCompany.slug,
      deletedCompany.created_at,
      deletedCompany.updated_at,
      deletedCompany.deleted_at,
    );
  }
}
