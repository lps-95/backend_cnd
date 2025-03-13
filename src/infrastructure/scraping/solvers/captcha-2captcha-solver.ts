import { env } from '@/config/env';
import axios from 'axios';
import 'dotenv/config';
import FormData from 'form-data';
import fs from 'fs-extra';

const TWO_CAPTCHA_API_KEY = env.TWO_CAPTCHA_API_KEY;
if (!TWO_CAPTCHA_API_KEY) {
  throw new Error('❌ Variável TWO_CAPTCHA_API_KEY não configurada.');
}

/**
 * Resolve o captcha enviando a imagem para o 2Captcha e obtendo o resultado.
 * @param imagePath Caminho da imagem do captcha
 * @returns Texto do captcha resolvido
 */
export async function solveCaptcha(imagePath: string): Promise<string> {
  try {
    console.log(`📤 Enviando captcha para 2Captcha: ${imagePath}`);

    // Lê a imagem e converte para Base64
    const imageBase64 = await fs.readFile(imagePath, { encoding: 'base64' });

    // Cria o FormData para a requisição
    const formData = new FormData();
    formData.append('key', TWO_CAPTCHA_API_KEY);
    formData.append('method', 'base64'); // Envia a imagem como Base64
    formData.append('body', imageBase64);
    formData.append('json', '1'); // Resposta em JSON
    formData.append('regsense', '1'); // Sensível a maiúsculas/minúsculas
    formData.append('numeric', '0'); // Pode conter letras e números
    formData.append('phrase', '0'); // Captcha não contém frases
    formData.append('min_len', '5');
    formData.append('max_len', '5');

    // Envia a requisição para criar a tarefa
    const createTaskResponse = await axios.post(
      'http://2captcha.com/in.php',
      formData,
      {
        headers: formData.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      },
    );

    if (createTaskResponse.data.status !== 1) {
      throw new Error(
        `❌ Erro ao enviar captcha para 2Captcha: ${createTaskResponse.data.request}`,
      );
    }

    // Obtém o ID da tarefa
    const captchaId = createTaskResponse.data.request;
    console.log(`✅ Tarefa criada com ID: ${captchaId}`);

    // Polling para verificar o resultado do captcha
    let captchaText = '';
    for (let i = 0; i < 20; i++) {
      await new Promise((resolve) => setTimeout(resolve, 5000)); // Espera 5s antes de verificar o resultado

      const resultResponse = await axios.get('http://2captcha.com/res.php', {
        params: {
          key: TWO_CAPTCHA_API_KEY,
          action: 'get',
          id: captchaId,
          json: 1,
        },
      });

      if (resultResponse.data.status === 1) {
        captchaText = resultResponse.data.request;
        console.log(`✅ Captcha resolvido: "${captchaText}"`);
        break;
      } else if (resultResponse.data.request === 'CAPCHA_NOT_READY') {
        console.log(`⏳ Tentativa ${i + 1}: Aguardando resultado...`);
        continue;
      } else {
        throw new Error(`❌ Erro do 2Captcha: ${resultResponse.data.request}`);
      }
    }

    if (!captchaText) {
      throw new Error(
        '⏳ Timeout: Não foi possível resolver o captcha a tempo.',
      );
    }

    return captchaText.trim();
  } catch (error) {
    console.error(`❌ Erro ao resolver captcha: ${error}`);
    throw error;
  }
}

