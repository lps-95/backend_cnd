// src/domain/repositories/company.repository.ts
import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/company/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';

export interface ICompanyRepository {
  create(data: CreateCompanyDTO): Promise<Company>;
  findById(id: string): Promise<Company | null>;
  findBySlug(slug: string): Promise<Company | null>;
  findAll(): Promise<Company[]>;
  update(companyId: string, data: UpdateCompanyDTO): Promise<Company>;
  delete(companyId: string): Promise<Company>;
}
