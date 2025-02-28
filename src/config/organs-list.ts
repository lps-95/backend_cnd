// src/config/organs-list.ts

export interface OrganData {
  name: string;
  url: string; // Pode ser a URL de teste da API ou um link genérico
  integrationType: 'API' | 'SCRAPING';
}

/**
 * Esta lista contém TODOS os órgãos, com `integrationType` inicial.
 * Se você já souber que não há API para algum órgão, defina 'SCRAPING'.
 * Se não tiver a URL exata, pode colocar uma placeholder ou deixá-la vazia.
 */
export const ORGANS: OrganData[] = [
  {
    name: '1º OFÍCIO DISTRIBUIDOR DE CURITIBA',
    url: 'https://example.com/oficio1',
    integrationType: 'SCRAPING',
  },
  {
    name: 'TRIBUNAL DE JUSTIÇA DO PARANÁ',
    url: 'https://api.tjpr.jus.br',
    integrationType: 'API',
  },
  {
    name: 'PREFEITURA DE MANAUS',
    url: 'https://example.com/manaus',
    integrationType: 'API',
  },
  {
    name: 'PREFEITURA DE SALVADOR',
    url: 'https://example.com/salvador',
    integrationType: 'API',
  },
  // ... e assim por diante para todos da sua lista
];
