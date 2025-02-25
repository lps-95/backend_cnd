// src/scripts/verify-api.ts
import axios from 'axios';

/**
 * Faz requisição HEAD (ou GET) para verificar se a URL responde status 2xx.
 * Se falhar ou demorar além de `timeoutMs`, retorna false.
 */
export async function verifyApi(
  url: string,
  timeoutMs = 3000,
): Promise<boolean> {
  try {
    // Se o endpoint não aceitar HEAD, substitua por GET
    const response = await axios.head(url, { timeout: timeoutMs });
    return response.status >= 200 && response.status < 300;
  } catch (error) {
    console.error(
      `Falha ao verificar API em ${url}:`,
      (error as Error).message,
    );
    return false;
  }
}
