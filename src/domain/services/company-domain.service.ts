import { Company } from '../entities/company.entity';

export abstract class CompanyDomainService {
  abstract createCompany(data: Partial<Company>): Promise<Company>;
  abstract findCompanyById(id: string): Promise<Company | null>;
  abstract listCompanies(): Promise<Company[]>;
  abstract updateCompany(id: string, data: Partial<Company>): Promise<Company>;
  abstract deleteCompany(id: string): Promise<Company>;
}

