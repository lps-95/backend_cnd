import axios from 'axios';

// Recebe a chave da 2Captcha, a siteKey do Turnstile, e a URL da página
export async function solveCloudflareTurnstile(
  twoCaptchaApiKey: string,
  siteKey: string,
  pageUrl: string
): Promise<string> {
  // Envia a solicitação inicial para 2Captcha
  const inUrl = `http://2captcha.com/in.php?key=${twoCaptchaApiKey}&method=turnstile&sitekey=${siteKey}&pageurl=${encodeURIComponent(pageUrl)}&json=1`;
  const inResponse = await axios.get(inUrl);
  if (inResponse.data.status !== 1) {
    throw new Error(`Erro ao enviar captcha para 2Captcha: ${inResponse.data.request}`);
  }
  const requestId = inResponse.data.request;

  console.log(`🔎 Aguardando 2Captcha resolver Turnstile... (Request ID: ${requestId})`);

  // Tenta obter o token resolvido em até 90 segundos (30 tentativas de 3s)
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const resUrl = `http://2captcha.com/res.php?key=${twoCaptchaApiKey}&action=get&id=${requestId}&json=1`;
    const resResponse = await axios.get(resUrl);
    if (resResponse.data.status === 1) {
      console.log(`✅ Turnstile resolvido: ${resResponse.data.request}`);
      return resResponse.data.request; // token
    }
    if (resResponse.data.request !== 'CAPCHA_NOT_READY') {
      throw new Error(`Erro ao resolver Turnstile: ${resResponse.data.request}`);
    }
  }

  throw new Error('Tempo excedido para resolver o Turnstile via 2Captcha');
}
