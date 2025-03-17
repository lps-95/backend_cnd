import { createClient, RedisClientType } from 'redis';

export const redisClient: RedisClientType = createClient({
  socket: {
    reconnectStrategy: (retries) => Math.min(retries * 50, 1000),
  },
});

redisClient.on('error', (err) => {
  console.error('❌ Erro no Redis:', err);
});

