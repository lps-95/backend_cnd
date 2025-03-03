export class Email {
  public readonly value: string;

  constructor(email: string) {
    if (!Email.validateEmail(email)) {
      throw new Error('Email inválido.');
    }
    this.value = email.toLowerCase();
  }

  static validateEmail(email: string): boolean {
    // Regex simples para validação de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

export function validateEmail(email: string): boolean {
  return Email.validateEmail(email);
}
