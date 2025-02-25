// src/infrastructure/services/rate-limiter.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class RateLimiterService {
  // Exemplo in-memory (NÃO usar em produção).
  // Em produção, usar Redis ou outra store distribuída.
  private counts: Record<string, number> = {};

  private maxConsultsPerDay = 10;

  /**
   * Verifica se uma empresa pode fazer uma nova consulta.
   *
   * Retorna `false` se a empresa tiver feito o número máximo
   * de consultas permitido por dia.
   *
   * @param companyId O ID da empresa.
   */
  canConsult(companyId: string): boolean {
    const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
    const key = `${companyId}:${today}`;

    const current = this.counts[key] || 0;
    if (current >= this.maxConsultsPerDay) {
      return false;
    }

    this.counts[key] = current + 1;
    return true;
  }
}
