export class CNPJ {
  public readonly value: string;

  private constructor(cnpj: string) {
    if (!CNPJ.validateCNPJ(cnpj)) {
      throw new Error('CNPJ inválido.');
    }
    this.value = cnpj.replace(/\D/g, ''); // Remove caracteres não numéricos
  }

  static create(cnpj: string): CNPJ {
    return new CNPJ(cnpj);
  }

  static validateCNPJ(cnpj: string): boolean {
    const cleanedCNPJ = cnpj.replace(/\D/g, '');
    if (cleanedCNPJ.length !== 14) return false;

    let size = cleanedCNPJ.length - 2;
    let numbers = cleanedCNPJ.substring(0, size);
    const digits = cleanedCNPJ.substring(size);
    let sum = 0;
    let pos = size - 7;

    for (let i = size; i >= 1; i--) {
      sum += parseInt(numbers.charAt(size - i)) * pos--;
      if (pos < 2) pos = 9;
    }

    let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (result !== parseInt(digits.charAt(0))) return false;

    size = size + 1;
    numbers = cleanedCNPJ.substring(0, size);
    sum = 0;
    pos = size - 7;
    for (let i = size; i >= 1; i--) {
      sum += parseInt(numbers.charAt(size - i)) * pos--;
      if (pos < 2) pos = 9;
    }

    result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    return result === parseInt(digits.charAt(1));
  }
}
