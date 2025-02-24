import { Queue } from 'bullmq';

export const cndQueue = new Queue('cndQueue', {
  connection: {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
  },
});
