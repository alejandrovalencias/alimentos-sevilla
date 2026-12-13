import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { Usuario } from '../src/usuarios/usuario.entity';
import { crearAppPrueba, DEMO, loginDemo } from './helpers';

const sufijo = Date.now();
const NORMAL = { email: `operador.${sufijo}@sevilla.local`, nombre: 'Operador de prueba', password: 'Operador123', rol: 'usuario' };

async function login(app: INestApplication, email: string, password: string): Promise<string> {
  const r = await request(app.getHttpServer()).post('/api/auth/login').send({ email, password });
  return (r.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
}

describe('Roles y gestión de usuarios (e2e)', () => {
  let app: INestApplication;
  let admin: string;
  let normal: string;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await crearAppPrueba();
    admin = await loginDemo(app);
  });
  afterAll(async () => {
    // Limpieza de los usuarios de prueba. Su traza de auditoría los referencia (FK RESTRICT),
    // así que primero se borra esa traza de prueba. Si algo falla, la prueba lo hace visible.
    const ds = app.get(DataSource);
    for (const email of [NORMAL.email, `nuevo.${sufijo}@sevilla.local`]) {
      const u = await ds.getRepository(Usuario).findOne({ where: { email } });
      if (!u) continue;
      await ds.query('DELETE FROM historial_solicitudes WHERE usuario_id = $1', [u.id]);
      await ds.getRepository(Usuario).delete({ id: u.id });
    }
    expect(await ds.getRepository(Usuario).count({ where: { email: NORMAL.email } })).toBe(0);
    await app.close();
  });

  it('el usuario demo es admin: login y /auth/me incluyen el rol', async () => {
    const r = await http().post('/api/auth/login').send(DEMO);
    expect(r.body.usuario.rol).toBe('admin');
    const me = await http().get('/api/auth/me').set('Cookie', admin);
    expect(me.body.usuario.rol).toBe('admin');
  });

  it('admin crea un usuario de rol "usuario" (201, sin devolver el hash)', async () => {
    const r = await http().post('/api/usuarios').set('Cookie', admin).send(NORMAL);
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ email: NORMAL.email, nombre: NORMAL.nombre, rol: 'usuario' });
    expect(JSON.stringify(r.body)).not.toMatch(/password|hash/i);
    normal = await login(app, NORMAL.email, NORMAL.password);
    const me = await http().get('/api/auth/me').set('Cookie', normal);
    expect(me.body.usuario).toMatchObject({ email: NORMAL.email, rol: 'usuario' });
  });

  it('email repetido (sin importar mayúsculas) → 409', async () => {
    const r = await http().post('/api/usuarios').set('Cookie', admin).send({ ...NORMAL, email: NORMAL.email.toUpperCase() });
    expect(r.status).toBe(409);
    expect(r.body.message).toBe('Ya existe un usuario con ese email');
  });

  it.each([
    ['email inválido', { email: 'no-es-email' }, 'email'],
    ['contraseña corta', { password: 'Ab1' }, 'password'],
    ['contraseña sin números', { password: 'SoloLetras' }, 'password'],
    ['rol fuera de catálogo', { rol: 'superadmin' }, 'rol'],
    ['nombre vacío', { nombre: '  ' }, 'nombre'],
  ])('validación: %s → 400', async (_c, cambio, campo) => {
    const r = await http()
      .post('/api/usuarios')
      .set('Cookie', admin)
      .send({ ...NORMAL, email: `x.${sufijo}@sevilla.local`, ...cambio });
    expect(r.status).toBe(400);
    expect(r.body.detalles.map((d: { campo: string }) => d.campo)).toContain(campo);
  });

  it('admin lista usuarios (sin hashes)', async () => {
    const r = await http().get('/api/usuarios').set('Cookie', admin);
    expect(r.status).toBe(200);
    const emails = r.body.map((u: { email: string }) => u.email);
    expect(emails).toEqual(expect.arrayContaining([DEMO.email, NORMAL.email]));
    expect(JSON.stringify(r.body)).not.toMatch(/password|hash/i);
  });

  it('rol "usuario": no gestiona usuarios (403)', async () => {
    expect((await http().get('/api/usuarios').set('Cookie', normal)).status).toBe(403);
    const r = await http().post('/api/usuarios').set('Cookie', normal).send({ ...NORMAL, email: `nuevo.${sufijo}@sevilla.local` });
    expect(r.status).toBe(403);
    expect(r.body.message).toBe('No tienes permiso para realizar esta acción');
  });

  it('rol "usuario": crea y edita solicitudes, pero NO elimina (403); admin sí', async () => {
    const c = await http()
      .post('/api/solicitudes')
      .set('Cookie', normal)
      .send({ titulo: 'Solicitud del operador', descripcion: 'Creada por un usuario sin rol admin.', area: 'Operaciones', prioridad: 'Baja' });
    expect(c.status).toBe(201);
    expect(c.body.creadoPor.nombre).toBe(NORMAL.nombre);
    expect((await http().patch(`/api/solicitudes/${c.body.id}`).set('Cookie', normal).send({ estado: 'En curso' })).status).toBe(200);
    expect((await http().delete(`/api/solicitudes/${c.body.id}`).set('Cookie', normal)).status).toBe(403);
    expect((await http().get(`/api/solicitudes/${c.body.id}`).set('Cookie', normal)).status).toBe(200);
    expect((await http().delete(`/api/solicitudes/${c.body.id}`).set('Cookie', admin)).status).toBe(204);
  });

  describe('cambio de contraseña por el admin', () => {
    let idNormal: string;
    beforeAll(async () => {
      const lista = await http().get('/api/usuarios').set('Cookie', admin);
      idNormal = lista.body.find((u: { email: string }) => u.email === NORMAL.email).id;
    });

    it('rol "usuario" no puede cambiar contraseñas (403)', async () => {
      const r = await http().patch(`/api/usuarios/${idNormal}/password`).set('Cookie', normal).send({ password: 'OtraClave123' });
      expect(r.status).toBe(403);
    });

    it.each([
      ['corta', 'Ab1'],
      ['sin números', 'SoloLetrasAqui'],
    ])('contraseña %s → 400', async (_c, password) => {
      const r = await http().patch(`/api/usuarios/${idNormal}/password`).set('Cookie', admin).send({ password });
      expect(r.status).toBe(400);
      expect(r.body.detalles[0].campo).toBe('password');
    });

    it('id no uuid → 400; usuario inexistente → 404', async () => {
      expect((await http().patch('/api/usuarios/abc/password').set('Cookie', admin).send({ password: 'NuevaClave123' })).status).toBe(400);
      const r = await http()
        .patch('/api/usuarios/00000000-0000-4000-8000-000000000000/password')
        .set('Cookie', admin)
        .send({ password: 'NuevaClave123' });
      expect(r.status).toBe(404);
      expect(r.body.message).toBe('Usuario no encontrado');
    });

    it('admin cambia la contraseña: la vieja deja de servir y la nueva entra', async () => {
      const r = await http().patch(`/api/usuarios/${idNormal}/password`).set('Cookie', admin).send({ password: 'NuevaClave123' });
      expect(r.status).toBe(204);
      const vieja = await http().post('/api/auth/login').send({ email: NORMAL.email, password: NORMAL.password });
      expect(vieja.status).toBe(401);
      const nueva = await http().post('/api/auth/login').send({ email: NORMAL.email, password: 'NuevaClave123' });
      expect(nueva.status).toBe(200);
      expect(nueva.body.usuario.rol).toBe('usuario');
    });
  });

  it('sin sesión → 401 en /usuarios', async () => {
    expect((await http().get('/api/usuarios')).status).toBe(401);
  });
});
