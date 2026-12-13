import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/app.setup';
import { loadEnv } from '../src/config/load-env';

loadEnv();

export const DEMO = {
  email: process.env.SEED_DEMO_EMAIL as string,
  password: process.env.SEED_DEMO_PASSWORD as string,
};

export async function crearAppPrueba(): Promise<INestApplication> {
  const ref = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = ref.createNestApplication();
  configurarApp(app);
  await app.init();
  return app;
}

/** Inicia sesión con el usuario demo y devuelve la cookie de sesión. */
export async function loginDemo(app: INestApplication): Promise<string> {
  const r = await request(app.getHttpServer()).post('/api/auth/login').send(DEMO);
  const cookies = r.headers['set-cookie'] as unknown as string[];
  return cookies[0].split(';')[0];
}
