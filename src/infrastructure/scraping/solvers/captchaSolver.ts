// src/infrastructure/scraping/solvers/captchaSolver.ts
import axios from 'axios';
// Ajuste o caminho para o arquivo de configuração, conforme a sua estrutura:
import { Page } from 'playwright'; // Certifique-se de importar do pacote "playwright"
import { env } from '../../../config/env';

export async function solveCaptcha(page: Page): Promise<string> {
  // Captura o elemento do CAPTCHA e extrai a imagem em base64
  const captchaElement = await page.$('#idImgBase64');
  if (!captchaElement) {
    throw new Error('Elemento do CAPTCHA não encontrado.');
  }
  const captchaSrc = await captchaElement.getAttribute('src');
  if (!captchaSrc) {
    throw new Error('Não foi possível obter a imagem do CAPTCHA.');
  }

  // Remover o prefixo "data:image/png;base64,"
  const base64Data = captchaSrc.split(',')[1];

  // Prepara os dados para envio ao 2Captcha
  const formData = new URLSearchParams();
  formData.append('key', env.TWO_CAPTCHA_API_KEY || '');
  formData.append('method', 'base64');
  formData.append('body', base64Data);
  formData.append('json', '1');

  // Envia a imagem para o 2Captcha
  const uploadResponse = await axios.post(
    'http://2captcha.com/in.php',
    formData,
  );
  if (uploadResponse.data.status !== 1) {
    throw new Error(`Erro ao enviar CAPTCHA: ${uploadResponse.data.request}`);
  }

  const captchaId = uploadResponse.data.request;
  console.log(`✅ CAPTCHA enviado. ID: ${captchaId}`);

  // Aguarda a resolução do CAPTCHA
  let captchaSolution = '';
  for (let attempt = 0; attempt < 20; attempt++) {
    await new Promise((res) => setTimeout(res, 5000)); // espera 5 segundos entre as tentativas

    const res = await axios.get(
      `http://2captcha.com/res.php?key=${env.TWO_CAPTCHA_API_KEY}&action=get&id=${captchaId}&json=1`,
    );
    if (res.data.status === 1) {
      captchaSolution = res.data.request;
      break;
    } else if (res.data.request !== 'CAPCHA_NOT_READY') {
      throw new Error(`Erro na resolução do CAPTCHA: ${res.data.request}`);
    }
    console.log(
      `🔎 Aguardando resolução do CAPTCHA... Tentativa ${attempt + 1}`,
    );
  }

  if (!captchaSolution) {
    throw new Error('Timeout ao aguardar resolução do CAPTCHA.');
  }

  console.log(`✅ CAPTCHA resolvido: ${captchaSolution}`);
  return captchaSolution;
}

