import { env } from '@/config/env';
import axios from 'axios';
import FormData from 'form-data';

/**
 * Envia a imagem do CAPTCHA para o 2Captcha e retorna a solução.
 * @param imageBuffer Buffer da imagem do CAPTCHA.
 * @returns Texto do CAPTCHA resolvido.
 */
export async function solveCaptchaImageWith2Captcha(
  imageBuffer: Buffer,
): Promise<string> {
  const apiKey = env.TWO_CAPTCHA_API_KEY;
  if (!apiKey) {
    throw new Error('Chave TWO_CAPTCHA_API_KEY não configurada.');
  }

  console.log('📤 Enviando CAPTCHA para 2Captcha...');

  // Criando FormData para envio como corpo da requisição
  const formData = new FormData();
  formData.append('key', apiKey);
  formData.append('method', 'base64'); // Enviamos a imagem como Base64
  formData.append('body', imageBuffer.toString('base64'));
  formData.append('json', '1'); // Resposta em JSON
  formData.append('regsense', '1'); // Sensível a maiúsculas/minúsculas
  formData.append('numeric', '0'); // Permite letras e números
  formData.append('min_len', '5');
  formData.append('max_len', '5');

  // Enviando a requisição para o 2Captcha
  const response = await axios.post('http://2captcha.com/in.php', formData, {
    headers: formData.getHeaders(),
    maxContentLength: Infinity,
    maxBodyLength: Infinity,
  });

  if (response.data.status !== 1) {
    throw new Error(
      `❌ Erro ao enviar CAPTCHA para 2Captcha: ${response.data.request}`,
    );
  }

  const captchaId = response.data.request;
  console.log(`✅ Tarefa criada no 2Captcha. ID: ${captchaId}`);

  let solvedCaptcha = '';
  for (let i = 0; i < 20; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5000)); // Espera 5 segundos

    const resultResponse = await axios.get('http://2captcha.com/res.php', {
      params: { key: apiKey, action: 'get', id: captchaId, json: 1 },
    });

    if (resultResponse.data.status === 1) {
      solvedCaptcha = resultResponse.data.request;
      console.log(`✅ CAPTCHA resolvido: "${solvedCaptcha}"`);
      return solvedCaptcha.trim();
    }
  }

  throw new Error('⏳ Timeout: Não foi possível resolver o CAPTCHA a tempo.');
}

