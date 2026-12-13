import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { crearAppPrueba, DEMO } from './helpers';

describe('Límite de intentos de login (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.LOGIN_MAX_INTENTOS = '3';
    process.env.LOGIN_VENTANA_SEG = '60';
    app = await crearAppPrueba();
  });
  afterAll(async () => {
    process.env.LOGIN_MAX_INTENTOS = '1000';
    await app.close();
  });

  it('a partir del intento 4 en la ventana → 429 con mensaje en español', async () => {
    const intento = () =>
      request(app.getHttpServer()).post('/api/auth/login').send({ email: DEMO.email, password: 'mala' });
    for (let i = 0; i < 3; i++) expect((await intento()).status).toBe(401);
    const r = await intento();
    expect(r.status).toBe(429);
    expect(r.body.message).toBe('Demasiados intentos de inicio de sesión. Espera un minuto e inténtalo de nuevo.');
    // Ni siquiera la contraseña correcta pasa mientras dure el bloqueo.
    const ok = await request(app.getHttpServer()).post('/api/auth/login').send(DEMO);
    expect(ok.status).toBe(429);
  });

  it('el límite no afecta a otras rutas', async () => {
    const r = await request(app.getHttpServer()).get('/api/auth/me');
    expect(r.status).toBe(401);
  });
});
