import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { crearAppPrueba, loginDemo } from './helpers';

const nueva = {
  titulo: 'Solicitud con historial',
  descripcion: 'Solicitud creada por las pruebas del historial de cambios.',
  area: 'Operaciones',
  prioridad: 'Baja',
};

interface Entrada {
  accion: string;
  usuario: { nombre: string } | null;
  cambios: Record<string, { antes: unknown; despues: unknown }> | null;
  detalle: string | null;
  codigo: string;
  createdAt: string;
}

describe('Historial de solicitudes (e2e)', () => {
  let app: INestApplication;
  let cookie: string;
  const http = () => request(app.getHttpServer());
  const historial = async (id: string): Promise<Entrada[]> =>
    (await http().get(`/api/solicitudes/${id}/historial`).set('Cookie', cookie)).body;

  beforeAll(async () => {
    app = await crearAppPrueba();
    cookie = await loginDemo(app);
  });
  afterAll(async () => {
    await app.close();
  });

  it('sin sesión → 401; id no uuid → 400; sin solicitud ni historial → 404', async () => {
    expect((await http().get('/api/solicitudes/00000000-0000-4000-8000-000000000000/historial')).status).toBe(401);
    expect((await http().get('/api/solicitudes/abc/historial').set('Cookie', cookie)).status).toBe(400);
    expect((await http().get('/api/solicitudes/00000000-0000-4000-8000-000000000000/historial').set('Cookie', cookie)).status).toBe(404);
  });

  it('registra quién y qué en cada acción, más reciente primero, y conserva la traza al eliminar', async () => {
    const c = await http().post('/api/solicitudes').set('Cookie', cookie).send(nueva);
    const id = c.body.id as string;

    let h = await historial(id);
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({ accion: 'creada', codigo: c.body.codigo, usuario: { nombre: 'Usuario Demo' } });
    expect(h[0].cambios).toMatchObject({ titulo: { antes: null, despues: nueva.titulo }, estado: { antes: null, despues: 'Pendiente' } });

    await http().patch(`/api/solicitudes/${id}`).set('Cookie', cookie).send({ estado: 'En curso', prioridad: 'Baja' });
    h = await historial(id);
    expect(h[0].accion).toBe('actualizada');
    // Solo el campo que cambió (la prioridad ya era Baja).
    expect(h[0].cambios).toEqual({ estado: { antes: 'Pendiente', despues: 'En curso' } });

    // Un PATCH sin cambios reales no deja traza.
    await http().patch(`/api/solicitudes/${id}`).set('Cookie', cookie).send({ estado: 'En curso' });
    expect(await historial(id)).toHaveLength(2);

    await http().post(`/api/solicitudes/${id}/analisis`).set('Cookie', cookie);
    h = await historial(id);
    expect(h[0].accion).toBe('analisis_regenerado');
    expect(h[0].detalle).toMatch(/^Sugerencia: /);

    await http().delete(`/api/solicitudes/${id}`).set('Cookie', cookie);
    const r = await http().get(`/api/solicitudes/${id}/historial`).set('Cookie', cookie);
    expect(r.status).toBe(200);
    expect(r.body.map((e: Entrada) => e.accion)).toEqual(['eliminada', 'analisis_regenerado', 'actualizada', 'creada']);
    const fechas = r.body.map((e: Entrada) => new Date(e.createdAt).getTime());
    expect([...fechas].sort((a, b) => b - a)).toEqual(fechas);
  });

  it('no se puede escribir en el historial desde la API', async () => {
    const c = await http().post('/api/solicitudes').set('Cookie', cookie).send(nueva);
    const r = await http().post(`/api/solicitudes/${c.body.id}/historial`).set('Cookie', cookie).send({ accion: 'x' });
    expect(r.status).toBe(404);
    await http().delete(`/api/solicitudes/${c.body.id}`).set('Cookie', cookie);
  });
});
