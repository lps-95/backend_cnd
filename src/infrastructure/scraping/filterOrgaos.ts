// src/infrastructure/scraping/filterOrgaos.ts

import { Orgao } from '@/domain/interfaces/organ.interface';

export function filterOrgaos(orgaos: Orgao[]): Orgao[] {
  // Filtra os órgãos que sejam de Curitiba ou que contenham palavras-chave federais (exemplo)
  const filtered = orgaos.filter((item) => {
    const isCuritiba = item.city.trim().toLowerCase() === 'curitiba';
    const isFederal =
      /federal|controladoria geral da união|ministério público federal/i.test(
        item.name,
      );
    return isCuritiba || isFederal;
  });

  // Se a quantidade filtrada for menor que 40, completa com os restantes (sem duplicar)
  if (filtered.length < 40) {
    const additionalNeeded = 40 - filtered.length;
    const additional = orgaos
      .filter((item) => !filtered.includes(item))
      .slice(0, additionalNeeded);
    return [...filtered, ...additional];
  }
  return filtered;
}
