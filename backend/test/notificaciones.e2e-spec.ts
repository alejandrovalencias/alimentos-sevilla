import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { Notificacion } from '../src/notificaciones/notificacion.entity';
import { crearAppPrueba, loginDemo } from './helpers';

const nueva = {
  titulo: 'Prueba de historial de notificaciones',
  descripcion: 'Solicitud creada por las pruebas del módulo de notificaciones.',
  area: 'Operaciones',
  prioridad: 'Baja',
};

describe('Consulta de notificaciones (e2e)', () => {
  let app: INestApplication;
  let cookie: string;
  let solicitudId: string;
  let codigo: string;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await crearAppPrueba();
    cookie = await loginDemo(app);
    const c = await http().post('/api/solicitudes').set('Cookie', cookie).send(nueva);
    solicitudId = c.body.id;
    codigo = c.body.codigo;
    // Intentos registrados directamente (no depende de que el servicio externo esté arriba).
    const repo = app.get(DataSource).getRepository(Notificacion);
    // Por separado: cada save es su propia transacción y recibe su propia hora (como en la app real).
    await repo.save(repo.create({ solicitudId, resultado: 'enviada', idExterno: 'NOT-901', detalleError: null }));
    await repo.save(
      repo.create({ solicitudId, resultado: 'fallida', idExterno: null, detalleError: 'El servicio de notificaciones no está disponible. Intenta de nuevo.' }),
    );
  });
  afterAll(async () => {
    await http().delete(`/api/solicitudes/${solicitudId}`).set('Cookie', cookie);
    await app.close();
  });

  it('sin sesión → 401', async () => {
    expect((await http().get('/api/notificaciones')).status).toBe(401);
    expect((await http().get('/api/notificaciones/indicadores')).status).toBe(401);
  });

  it('lista paginada con datos de la solicitud, más recientes primero', async () => {
    const r = await http().get('/api/notificaciones?porPagina=100').set('Cookie', cookie);
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ pagina: 1, porPagina: 100 });
    const propias = r.body.items.filter((n: { solicitud: { id: string } }) => n.solicitud.id === solicitudId);
    expect(propias).toHaveLength(2);
    expect(propias[0]).toMatchObject({ resultado: 'fallida', idExterno: null, solicitud: { codigo, titulo: nueva.titulo } });
    expect(propias[1]).toMatchObject({ resultado: 'enviada', idExterno: 'NOT-901' });
    const fechas = r.body.items.map((n: { createdAt: string }) => new Date(n.createdAt).getTime());
    expect([...fechas].sort((a, b) => b - a)).toEqual(fechas);
  });

  it('filtra por resultado', async () => {
    const r = await http().get('/api/notificaciones?resultado=enviada&porPagina=100').set('Cookie', cookie);
    expect(r.body.items.length).toBeGreaterThan(0);
    for (const n of r.body.items) expect(n.resultado).toBe('enviada');
    expect(r.body.total).toBe(r.body.items.length);
  });

  it('indicadores: total = enviadas + fallidas', async () => {
    const r = await http().get('/api/notificaciones/indicadores').set('Cookie', cookie);
    expect(r.status).toBe(200);
    expect(r.body.total).toBe(r.body.enviadas + r.body.fallidas);
    expect(r.body.enviadas).toBeGreaterThanOrEqual(1);
    expect(r.body.fallidas).toBeGreaterThanOrEqual(1);
  });

  it.each([['resultado=otro'], ['pagina=0'], ['porPagina=101']])('%s → 400', async (q) => {
    expect((await http().get(`/api/notificaciones?${q}`).set('Cookie', cookie)).status).toBe(400);
  });

  it('es de solo lectura: no hay POST/DELETE en /notificaciones', async () => {
    expect((await http().post('/api/notificaciones').set('Cookie', cookie).send({})).status).toBe(404);
  });
});
