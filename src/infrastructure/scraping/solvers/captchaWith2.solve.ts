import axios from 'axios';

export async function solveHCaptchaWith2Captcha(pageUrl: string, siteKey: string): Promise<string> {
  const apiKey = process.env.TWO_CAPTCHA_API_KEY;
  if (!apiKey) {
    throw new Error('Defina a variável TWO_CAPTCHA_API_KEY no .env');
  }

  // Monta o form para envio ao 2Captcha
  const formData = new URLSearchParams();
  formData.append('key', apiKey);
  formData.append('method', 'hcaptcha');
  formData.append('sitekey', siteKey);
  formData.append('pageurl', pageUrl);
  formData.append('json', '1');

  // 1) Envia o captcha
  const uploadUrl = 'http://2captcha.com/in.php';
  const { data: uploadResponse } = await axios.post(uploadUrl, formData);
  if (uploadResponse.status !== 1) {
    throw new Error(`Erro ao enviar hCaptcha: ${uploadResponse.request}`);
  }
  const captchaId = uploadResponse.request;
  console.log(`✅ hCaptcha enviado. ID: ${captchaId}`);

  // 2) Faz polling até resolver
  const resultUrl = `http://2captcha.com/res.php?key=${apiKey}&action=get&id=${captchaId}&json=1`;
  let captchaSolution = '';
  for (let attempt = 0; attempt < 30; attempt++) {
    await new Promise((res) => setTimeout(res, 5000)); // aguarda 5s
    const { data: checkResponse } = await axios.get(resultUrl);

    if (checkResponse.status === 1) {
      captchaSolution = checkResponse.request;
      break;
    } else if (checkResponse.request !== 'CAPCHA_NOT_READY') {
      throw new Error(`Erro na resolução do hCaptcha: ${checkResponse.request}`);
    }
    console.log(`🔎 Aguardando hCaptcha... Tentativa ${attempt + 1}`);
  }
  if (!captchaSolution) {
    throw new Error('Timeout ao aguardar resolução do hCaptcha.');
  }

  console.log(`✅ hCaptcha resolvido. token=${captchaSolution}`);
  return captchaSolution;
}
