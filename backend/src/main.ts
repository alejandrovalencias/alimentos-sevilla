import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configurarApp } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Detrás de un proxy (nginx en Docker): usar la IP real del cliente (límite de intentos de login).
  if (process.env.TRUST_PROXY) app.set('trust proxy', 1);
  configurarApp(app);
  const port = Number(process.env.PORT ?? 3000);
  // En local solo escucha en 127.0.0.1; en Docker, API_HOST=0.0.0.0 dentro de la red de compose.
  await app.listen(port, process.env.API_HOST ?? '127.0.0.1');
  Logger.log(`API en http://localhost:${port}/api`, 'Bootstrap');
}
void bootstrap();
