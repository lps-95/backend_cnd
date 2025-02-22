export * from '../../application/use-cases/auth/logout-user.use-case';
export * from '../../application/use-cases/auth/refresh-token.use-case'; // ✅ Adicionando para evitar erro de importação
export * from './auth/login-user.use-case';

export abstract class UseCase<Input, Output> {
  abstract execute(input: Input): Promise<Output>;
}
