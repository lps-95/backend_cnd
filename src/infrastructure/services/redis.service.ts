// src/infrastructure/services/redis.service.ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client!: RedisClientType; // Add the definite assignment assertion operator !

  onModuleInit() {
    this.client = createClient({
      socket: {
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
      username: 'default',
      password: process.env.REDIS_PASSWORD,
    });

    this.client.on('error', (err) => {
      console.error('Redis Client Error', err);
    });

    // Conecta de forma assíncrona
    this.client.connect().then(() => {
      console.log('Redis conectado!');
    });
  }

  onModuleDestroy() {
    // Encerra a conexão
    if (this.client) {
      return this.client.quit();
    }
  }

  // Métodos para encapsular a lógica de set/get
  async set(key: string, value: string): Promise<void> {
    await this.client.set(key, value);
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }
}

