import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule, ObserveInstrument } from './app.module.js';
import { AUTH_COOKIE } from './auth/auth.constants.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Parse cookies so the auth guard can read the HttpOnly token
  app.use(cookieParser());

  // Validate every request body/query against its DTO class (class-validator):
  // whitelist drops unknown fields, forbidNonWhitelisted rejects them with 400,
  // transform turns plain JSON into DTO instances and runs @Transform helpers
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  // Allow the Next.js frontend to send cookies with its requests
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    credentials: true,
  });

  // Swagger UI at /docs. Log in via POST /auth/login first:
  // the browser stores the HttpOnly cookie and sends it with the next requests
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Support API')
    .setDescription('Support tickets: auth, tickets and messages')
    .setVersion('1.0')
    .addCookieAuth(AUTH_COOKIE)
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  await app.listen(process.env.PORT ?? 4000);
}
await bootstrap();
