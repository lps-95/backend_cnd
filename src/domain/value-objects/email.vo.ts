export class Email {
  public readonly value: string;

  constructor(email: string) {
    if (!Email.validate(email)) {
      throw new Error('Email inválido.');
    }
    this.value = email.toLowerCase();
  }

  static validate(email: string): boolean {
    // Regex simples para validação de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
