import axios from 'axios';
import fs from 'fs-extra';

export async function solveCaptcha(
  imagePath: string,
  apiKey: string,
): Promise<string> {
  // Verifica se o arquivo de imagem existe
  if (!(await fs.pathExists(imagePath))) {
    throw new Error(`Arquivo de CAPTCHA não encontrado: ${imagePath}`);
  }

  // Converte a imagem para base64
  const base64Data = await fs.readFile(imagePath, { encoding: 'base64' });

  // Prepara os dados para envio ao 2Captcha
  const formData = new URLSearchParams();
  formData.append('key', apiKey);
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
      `http://2captcha.com/res.php?key=${apiKey}&action=get&id=${captchaId}&json=1`,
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

