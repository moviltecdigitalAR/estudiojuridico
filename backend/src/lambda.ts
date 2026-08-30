// Netlify Database expone la cadena de conexion con permisos completos
// via getConnectionString() (no siempre esta en process.env directamente).
// Prisma espera la variable DATABASE_URL.
import { getConnectionString } from '@netlify/database';

if (!process.env.DATABASE_URL) {
  try {
    const netlifyDbUrl = process.env.NETLIFY_DB_URL || getConnectionString();
    if (netlifyDbUrl) {
      process.env.DATABASE_URL = netlifyDbUrl;
    }
  } catch {
    // Sin Netlify Database disponible (ej. entorno local): se usa DATABASE_URL del .env
  }
}

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as express from 'express';
import * as serverless from 'serverless-http';
import helmet from 'helmet';
import * as compression from 'compression';
import * as cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { AppModule } from './app.module';

const bootstrap = async () => {
  const server = express();
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));

  app.enableCors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  });

  app.use(helmet());
  app.use(compression());
  app.use(cookieParser());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Estudio Jurídico San Juan API')
    .setDescription('API de gestión jurídica enterprise')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.init();
  return server;
};

let cachedHandler: any;

export const handler = async (event: any, context: any) => {
  if (!cachedHandler) {
    const server = await bootstrap();
    cachedHandler = serverless(server, {
      basePath: '/.netlify/functions/api',
    });
  }
  return cachedHandler(event, context);
};
