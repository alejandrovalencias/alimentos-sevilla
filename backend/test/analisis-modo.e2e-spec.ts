import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { crearAppPrueba, loginDemo } from './helpers';

describe('Modo de análisis de IA (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await crearAppPrueba();
  });
  afterAll(async () => {
    await app.close();
  });

  it('sin sesión → 401', async () => {
    expect((await request(app.getHttpServer()).get('/api/analisis/modo')).status).toBe(401);
  });

  it('informa el modo activo (las pruebas fuerzan simulado) sin exponer la clave', async () => {
    const cookie = await loginDemo(app);
    const r = await request(app.getHttpServer()).get('/api/analisis/modo').set('Cookie', cookie);
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ modo: 'simulado', modelo: null });
    expect(JSON.stringify(r.body)).not.toMatch(/sk-/);
  });
});
