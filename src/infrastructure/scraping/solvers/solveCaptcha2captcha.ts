import axios from 'axios';

/**
 * Exemplo de função para resolver captcha via 2Captcha,
 * recebendo um Buffer (imagem) e retornando a string do Captcha.
 */
export async function solveCaptcha2Captcha(imageBuffer: Buffer): Promise<string> {
  // 1) Converter buffer em base64
  const base64Data = imageBuffer.toString('base64');

  // 2) Enviar para o 2Captcha
  //    Certifique-se de que `TWO_CAPTCHA_API_KEY` está definido em seu .env
  const apiKey = process.env.TWO_CAPTCHA_API_KEY;
  if (!apiKey) {
    throw new Error('Chave TWO_CAPTCHA_API_KEY não configurada nas variáveis de ambiente.');
  }

  const formData = new URLSearchParams();
  formData.append('key', apiKey);
  formData.append('method', 'base64');
  formData.append('body', base64Data);
  formData.append('json', '1'); // para receber resposta em JSON

  // Endpoint de envio
  const uploadUrl = 'http://2captcha.com/in.php';

  const uploadResponse = await axios.post(uploadUrl, formData);
  if (uploadResponse.data.status !== 1) {
    throw new Error(`Erro ao enviar Captcha: ${uploadResponse.data.request}`);
  }

  const captchaId = uploadResponse.data.request;
  console.log(`✅ Captcha enviado. ID: ${captchaId}`);

  // 3) “Polling” para verificar se foi resolvido
  const resultUrl = `http://2captcha.com/res.php?key=${apiKey}&action=get&id=${captchaId}&json=1`;

  let captchaSolution = '';
  for (let attempt = 0; attempt < 20; attempt++) {
    // Espera 5 segundos entre as tentativas
    await new Promise((res) => setTimeout(res, 5000));

    const resCheck = await axios.get(resultUrl);
    if (resCheck.data.status === 1) {
      captchaSolution = resCheck.data.request;
      break;
    } else if (resCheck.data.request !== 'CAPCHA_NOT_READY') {
      // Se não for "CAPCHA_NOT_READY", é um erro real
      throw new Error(`Erro na resolução do Captcha: ${resCheck.data.request}`);
    }
    console.log(`🔎 Aguardando resolução do Captcha... Tentativa ${attempt + 1}`);
  }

  if (!captchaSolution) {
    throw new Error('Timeout ao aguardar resolução do Captcha.');
  }

  console.log(`✅ Captcha resolvido: ${captchaSolution}`);
  return captchaSolution;
}
