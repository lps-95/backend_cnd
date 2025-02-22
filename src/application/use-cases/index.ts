export * from './auth/logout-user.use-case';
export * from './auth/refresh-token.use-case';
export * from './auth/login-user.use-case';

// Exporte outros use-cases aqui
export * from './company/create-company.use-case';
export * from './company/update-company.use-case';
export * from './company/delete-company.use-case';
export * from './company/get-company.use-case';
export * from './company/list-companies.use-case';

export * from './employee/create-employee.use-case';
export * from './employee/update-employee-role.use-case';
export * from './employee/remove-employee.use-case';
export * from './employee/list-employees.use-case';

// E assim por diante...

// Pode também manter uma classe base de UseCase, se for útil:
export abstract class UseCase<Input, Output> {
  abstract execute(input: Input): Promise<Output>;
}
