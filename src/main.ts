// src/main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as dotenv from 'dotenv';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { env } from './config/env';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilita CORS com configurações padrão (ou personalize)
  app.enableCors({
    origin: ['https://seusite.com', 'https://outrodominio.com'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Validação global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true, // Converte o payload para o DTO automaticamente
      transformOptions: { enableImplicitConversion: true }, // Converte implicitamente os valores recebidos
      validateCustomDecorators: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter()); // Filtro de exceções global

  // Configuração do Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Minha API')
    .setDescription('Documentação da API')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Insira o token JWT aqui',
      },
      'access-token', // nome opcional para referência
    )
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const PORT = env.PORT || 3333;
  await app.listen(PORT, '0.0.0.0');
  console.log(`🚀 Server running on port ${PORT}`);
}

bootstrap().catch((err) => {
  console.error('Erro ao iniciar o servidor:', err);
  process.exit(1);
});
