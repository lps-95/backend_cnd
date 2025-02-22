import { InvalidTokenException } from '@/application/exceptions/auth/invalid-token.exception';
import { Injectable } from '@nestjs/common';

@Injectable()
export class TokenBlacklistService {
  private blacklist = new Set<string>();

  /**
   * Adiciona um token à blacklist.
   * @param token Token a ser invalidado.
   */
  async addToBlacklist(token: string): Promise<void> {
    await Promise.resolve();
    this.blacklist.add(token);
  }

  /**
   * Verifica se um token foi revogado.
   * @param token Token a ser verificado.
   * @returns `true` se o token estiver na blacklist, caso contrário `false`.
   */
  isBlacklisted(token: string): boolean {
    return this.blacklist.has(token);
  }

  /**
   * Lança uma exceção caso o token esteja na blacklist.
   * @param token Token a ser validado.
   */
  validateToken(token: string): void {
    if (this.isBlacklisted(token)) {
      throw new InvalidTokenException();
    }
  }

  /**
   * Limpa a blacklist (exemplo: reinicialização do sistema).
   */
  clearBlacklist(): void {
    this.blacklist.clear();
  }
}
