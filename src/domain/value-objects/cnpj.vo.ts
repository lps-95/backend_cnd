export class CNPJ {
  public readonly value: string;

  private constructor(cnpj: string) {
    if (!CNPJ.validateCNPJ(cnpj)) {
      throw new Error('CNPJ inválido.');
    }
    // Armazena somente os números
    this.value = cnpj.replace(/\D/g, '');
  }

  static create(cnpj: string): CNPJ {
    return new CNPJ(cnpj);
  }

  static validateCNPJ(cnpj: string): boolean {
    const cleanedCNPJ = cnpj.replace(/\D/g, '');
    if (cleanedCNPJ.length !== 14) return false;

    // Arrays de multiplicadores para os dígitos verificadores
    const multipliers1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const multipliers2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    const numbers = cleanedCNPJ.substring(0, 12).split('').map(Number);
    const digits = cleanedCNPJ.substring(12).split('').map(Number);

    const sum1 = numbers.reduce(
      (acc, num, index) => acc + num * multipliers1[index],
      0,
    );
    const firstCheck = sum1 % 11 < 2 ? 0 : 11 - (sum1 % 11);
    if (firstCheck !== digits[0]) return false;

    const numbers2 = cleanedCNPJ.substring(0, 13).split('').map(Number);
    const sum2 = numbers2.reduce(
      (acc, num, index) => acc + num * multipliers2[index],
      0,
    );
    const secondCheck = sum2 % 11 < 2 ? 0 : 11 - (sum2 % 11);
    return secondCheck === digits[1];
  }

  toString(): string {
    return this.value;
  }
}
