export abstract class EmployeeDomainService {
  abstract addUserToCompany(
    userId: string,
    companyId: string,
    role: string,
  ): Promise<void>;
  abstract findCompanyByUserId(userId: string): Promise<string | null>;
}

