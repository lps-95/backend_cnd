import axios from 'axios';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function solveRecaptchaV2(
  apiKey: string,
  sitekey: string,
  pageUrl: string,
): Promise<string> {
  // 1. Criar a tarefa no 2Captcha
  const createRes = await axios.post('https://api.2captcha.com/createTask', {
    clientKey: apiKey,
    task: {
      type: 'RecaptchaV2TaskProxyless',
      websiteURL: pageUrl,
      websiteKey: sitekey,
    },
  });

  if (createRes.data.errorId !== 0) {
    throw new Error(`2Captcha createTask error: ${createRes.data.errorCode}`);
  }
  const taskId = createRes.data.taskId;
  
  // 2. Polling para obter o resultado da tarefa com timeout global
  const timeout = 120000; // 120 segundos
  const startTime = Date.now();
  
  while (true) {
    if (Date.now() - startTime > timeout) {
      throw new Error('2Captcha getTaskResult error: Timeout atingido.');
    }
    await sleep(5000);
    const resResult = await axios.post('https://api.2captcha.com/getTaskResult', {
      clientKey: apiKey,
      taskId: taskId,
    });
    if (resResult.data.status === 'ready') {
      return resResult.data.solution.gRecaptchaResponse;
    }
    if (resResult.data.errorId !== 0) {
      throw new Error(`2Captcha getTaskResult error: ${resResult.data.errorCode}`);
    }
    // Continua aguardando enquanto a tarefa estiver processando
  }
}
