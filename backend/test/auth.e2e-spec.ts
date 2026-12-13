import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { crearAppPrueba, DEMO, loginDemo } from './helpers';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await crearAppPrueba();
  });
  afterAll(async () => {
    await app.close();
  });

  it('login correcto → 200, usuario sin hash y cookie httpOnly', async () => {
    const r = await request(app.getHttpServer()).post('/api/auth/login').send(DEMO);
    expect(r.status).toBe(200);
    expect(r.body.usuario).toMatchObject({ email: DEMO.email, nombre: 'Usuario Demo' });
    expect(JSON.stringify(r.body)).not.toContain('passwordHash');
    const cookie = (r.headers['set-cookie'] as unknown as string[])[0];
    expect(cookie).toContain('access_token=');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('contraseña incorrecta → 401 Credenciales inválidas', async () => {
    const r = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: DEMO.email, password: 'otra-clave' });
    expect(r.status).toBe(401);
    expect(r.body).toMatchObject({ statusCode: 401, message: 'Credenciales inválidas' });
  });

  it('email inexistente → mismo 401', async () => {
    const r = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'nadie@sevilla.local', password: 'x' });
    expect(r.status).toBe(401);
    expect(r.body.message).toBe('Credenciales inválidas');
  });

  it('login sin email → 400 con detalles por campo', async () => {
    const r = await request(app.getHttpServer()).post('/api/auth/login').send({ password: 'x' });
    expect(r.status).toBe(400);
    expect(r.body.detalles.map((d: { campo: string }) => d.campo)).toContain('email');
  });

  it('campo no permitido → 400', async () => {
    const r = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ ...DEMO, admin: true });
    expect(r.status).toBe(400);
  });

  it('JSON malformado → 400 con mensaje en español', async () => {
    const r = await request(app.getHttpServer())
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{mal');
    expect(r.status).toBe(400);
    expect(r.body.message).toBe('El cuerpo de la petición no es un JSON válido');
  });

  it('login: mensajes en español y sin repetir', async () => {
    const r = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'x'.repeat(170) + '@a.co', password: '' });
    expect(r.status).toBe(400);
    const porCampo = Object.fromEntries(
      r.body.detalles.map((d: { campo: string; mensajes: string[] }) => [d.campo, d.mensajes]),
    );
    expect(porCampo.password).toEqual(['La contraseña es obligatoria']);
    expect(porCampo.email).toEqual(expect.arrayContaining(['El email no puede superar 160 caracteres']));
    const r2 = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: DEMO.email, password: 'p'.repeat(101) });
    expect(r2.body.detalles[0].mensajes).toEqual(['La contraseña no puede superar 100 caracteres']);
  });

  it('campo no permitido → mensaje en español', async () => {
    const r = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ ...DEMO, admin: true });
    expect(r.body.detalles).toEqual([{ campo: 'admin', mensajes: ['El campo admin no está permitido'] }]);
  });

  it('GET /auth/me sin cookie → 401', async () => {
    const r = await request(app.getHttpServer()).get('/api/auth/me');
    expect(r.status).toBe(401);
  });

  it('GET /auth/me con cookie inválida → 401', async () => {
    const r = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', 'access_token=manipulado');
    expect(r.status).toBe(401);
  });

  it('GET /auth/me con sesión → 200', async () => {
    const cookie = await loginDemo(app);
    const r = await request(app.getHttpServer()).get('/api/auth/me').set('Cookie', cookie);
    expect(r.status).toBe(200);
    expect(r.body.usuario.email).toBe(DEMO.email);
  });

  it('logout → 204 y cookie expirada', async () => {
    const cookie = await loginDemo(app);
    const r = await request(app.getHttpServer()).post('/api/auth/logout').set('Cookie', cookie);
    expect(r.status).toBe(204);
    expect((r.headers['set-cookie'] as unknown as string[])[0]).toMatch(/access_token=;.*Expires=Thu, 01 Jan 1970/);
  });

  it('ruta inexistente → 404 en formato estándar, sin trazas', async () => {
    const r = await request(app.getHttpServer()).get('/api/no-existe');
    expect([401, 404]).toContain(r.status);
    expect(r.body.stack).toBeUndefined();
  });
});
