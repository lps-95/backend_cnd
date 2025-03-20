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

  // 🔹 Habilitar CORS corretamente para FlutterFlow e consumo externo
  app.enableCors({
    origin: '*', // Permite acesso de qualquer domínio (ideal para dev)
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Authorization',
    credentials: true,
  });

  // 🔹 Validação global dos DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true, // Converte automaticamente valores
      transformOptions: { enableImplicitConversion: true },
      validateCustomDecorators: true,
    }),
  );

  // 🔹 Filtro global para exceções personalizadas
  app.useGlobalFilters(new AllExceptionsFilter());

  // 🔹 Configuração do Swagger para Documentação
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API de Consulta CND')
    .setDescription(
      'Documentação detalhada da API de Consulta de Certidão Negativa de Débitos (CND).',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Insira o token JWT aqui para acessar endpoints protegidos.',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const PORT = env.PORT || 3333;
<<<<<<< HEAD
  await app.listen(PORT);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 Swagger Docs disponível em http://localhost:${PORT}/docs`);
=======
  await app.listen(PORT, '0.0.0.0');
  console.log(`🚀 Server running on port ${PORT}`);
>>>>>>> dev-docker-teste
}

bootstrap().catch((err) => {
  console.error('❌ Erro ao iniciar o servidor:', err);
  process.exit(1);
});
