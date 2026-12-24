import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { API_PREFIX, UNPREFIXED_ROUTES } from './common/constants/routes.js';
import { CORS_ALLOWED_HEADERS, CORS_METHODS, CORS_ORIGINS } from './common/constants/cors.js';

const bootstrap = async (): Promise<undefined> => {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix(API_PREFIX, { exclude: UNPREFIXED_ROUTES });
  app.enableCors({ origin: CORS_ORIGINS, methods: CORS_METHODS, allowedHeaders: CORS_ALLOWED_HEADERS });
  app.enableShutdownHooks();
  const port = app.get(ConfigService).getOrThrow<number>('PORT');
  await app.listen(port);
  new Logger('Bootstrap').log(`platform-api listening on port ${port}`);
  return undefined;
};

void bootstrap();
