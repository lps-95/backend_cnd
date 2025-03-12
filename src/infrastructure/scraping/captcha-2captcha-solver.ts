import axios from 'axios';
import 'dotenv/config';
import FormData from 'form-data';
import fs from 'fs-extra';

const TWO_CAPTCHA_API_KEY = process.env.TWO_CAPTCHA_API_KEY;
if (!TWO_CAPTCHA_API_KEY) {
  throw new Error('Variável TWO_CAPTCHA_API_KEY não configurada');
}

/**
 * Resolve o captcha enviando a imagem em base64 para o 2Captcha e fazendo polling para obter o resultado.
 */
export async function solveCaptcha(imagePath: string): Promise<string> {
  // Lê a imagem e converte para Base64
  const imageBase64 = await fs.readFile(imagePath, { encoding: 'base64' });

  // Cria o FormData com os parâmetros necessários
  const formData = new FormData();
  formData.append('key', TWO_CAPTCHA_API_KEY);
  formData.append('method', 'base64'); // Envia a imagem como Base64
  formData.append('body', imageBase64);
  formData.append('json', '1'); // Resposta em JSON
  formData.append('regsense', '1'); // Sensível a maiúsculas/minúsculas
  formData.append('numeric', '0'); // Pode conter letras e números
  formData.append('phrase', '0'); // Captcha não contém frases
  // Se souber o tamanho exato, pode definir min_len e max_len:
  formData.append('min_len', '5');
  formData.append('max_len', '5');

  // Envia a requisição POST para criar a tarefa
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
      `Erro ao enviar captcha para 2Captcha: ${createTaskResponse.data.request}`,
    );
  }

  // O ID da tarefa vem na propriedade "request"
  const captchaId = createTaskResponse.data.request;
  console.log(`Tarefa criada com ID: ${captchaId}`);

  // Polling para obter o resultado
  let captchaText = '';
  for (let i = 0; i < 20; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5000)); // espera 5 segundos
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
      console.log(`Captcha resolvido: "${captchaText}"`);
      break;
    } else if (resultResponse.data.request === 'CAPCHA_NOT_READY') {
      console.log(`Tentativa ${i + 1}: aguardando resultado...`);
      continue;
    } else {
      throw new Error(`Erro do 2Captcha: ${resultResponse.data.request}`);
    }
  }

  if (!captchaText) {
    throw new Error(
      'Timeout: Não foi possível resolver o captcha via 2Captcha a tempo.',
    );
  }

  return captchaText.trim();
}

// Exemplo de uso (para testes)
// Execute este arquivo isoladamente para testar:
// npx ts-node -r tsconfig-paths/register src/infrastructure/scraping/captcha-2captcha-solver.ts
if (require.main === module) {
  solveCaptcha('src/temp/captcha.png')
    .then((text) => console.log('Texto do captcha:', text))
    .catch((err) => console.error('Erro:', err));
}

