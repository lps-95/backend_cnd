import { compare, hash } from 'bcryptjs';

export class Password {
  private constructor(private readonly hashedPassword: string) {}

  static async create(plainPassword: string): Promise<Password> {
    const hashed = await hash(plainPassword, 10);
    return new Password(hashed);
  }

  async compare(plainPassword: string): Promise<boolean> {
    return compare(plainPassword, this.hashedPassword);
  }

  get value(): string {
    return this.hashedPassword;
  }
}
