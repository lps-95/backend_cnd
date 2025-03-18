import { env } from '@/config/env';
import axios from 'axios';

/**
 * Função que envia a imagem do captcha (Buffer) para o 2Captcha e retorna a solução.
 */
export async function solveCaptchaImageWith2Captcha(
  imageBuffer: Buffer,
): Promise<string> {
  // Converter o buffer em base64
  const base64Data = imageBuffer.toString('base64');

  // Verifica se a chave da API do 2Captcha está configurada
  const apiKey = env.TWO_CAPTCHA_API_KEY;
  if (!apiKey) {
    throw new Error('Chave TWO_CAPTCHA_API_KEY não configurada.');
  }

  // Prepara os dados para envio
  const formData = new URLSearchParams();
  formData.append('key', apiKey);
  formData.append('method', 'base64');
  formData.append('body', base64Data);
  formData.append('json', '1');

  // Envia para o 2Captcha
  const uploadUrl = 'http://2captcha.com/in.php';
  const uploadResponse = await axios.post(uploadUrl, formData);
  if (uploadResponse.data.status !== 1) {
    throw new Error(`Erro ao enviar captcha: ${uploadResponse.data.request}`);
  }
  const captchaId = uploadResponse.data.request;
  console.log(`✅ Captcha enviado. ID: ${captchaId}`);

  // Loop para aguardar a resolução
  const resultUrl = `http://2captcha.com/res.php?key=${apiKey}&action=get&id=${captchaId}&json=1`;
  let captchaSolution = '';
  for (let attempt = 0; attempt < 20; attempt++) {
    // Aguarda 5 segundos entre as tentativas
    await new Promise((res) => setTimeout(res, 5000));

    const resCheck = await axios.get(resultUrl);
    if (resCheck.data.status === 1) {
      captchaSolution = resCheck.data.request;
      break;
    } else if (resCheck.data.request !== 'CAPCHA_NOT_READY') {
      throw new Error(`Erro na resolução do captcha: ${resCheck.data.request}`);
    }
    console.log(
      `🔎 Aguardando resolução do captcha... Tentativa ${attempt + 1}`,
    );
  }

  if (!captchaSolution) {
    throw new Error('Timeout ao aguardar a resolução do captcha.');
  }

  console.log(`✅ Captcha resolvido: ${captchaSolution}`);
  return captchaSolution;
}

