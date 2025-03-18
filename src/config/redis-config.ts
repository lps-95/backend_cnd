import { createClient, RedisClientType } from 'redis';

export const redisClient: RedisClientType = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
    reconnectStrategy: (retries) => Math.min(retries * 50, 1000),
  },
});

redisClient.on('error', (err) => {
  console.error('❌ Erro no Redis:', err);
});

redisClient.connect();
