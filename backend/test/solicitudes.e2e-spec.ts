import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { crearAppPrueba, loginDemo } from './helpers';

const nueva = {
  titulo: 'Servidor de correo caído',
  descripcion: 'Nadie en la oficina puede enviar correos desde esta mañana, es urgente.',
  area: 'Tecnología',
  prioridad: 'Media',
};

describe('Solicitudes (e2e)', () => {
  let app: INestApplication;
  let cookie: string;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await crearAppPrueba();
    cookie = await loginDemo(app);
  });
  afterAll(async () => {
    await app.close();
  });

  it('sin sesión → 401 en todas las operaciones', async () => {
    expect((await http().get('/api/solicitudes')).status).toBe(401);
    expect((await http().post('/api/solicitudes').send(nueva)).status).toBe(401);
    expect((await http().get('/api/solicitudes/indicadores')).status).toBe(401);
  });

  it('crea → 201 con código, estado Pendiente, creador y análisis simulado', async () => {
    const r = await http().post('/api/solicitudes').set('Cookie', cookie).send(nueva);
    expect(r.status).toBe(201);
    expect(r.body.codigo).toMatch(/^SOL-\d{3,}$/);
    expect(r.body).toMatchObject({ titulo: nueva.titulo, estado: 'Pendiente', area: 'Tecnología', prioridad: 'Media' });
    expect(r.body.creadoPor.nombre).toBe('Usuario Demo');
    expect(r.body.analisis).toMatchObject({ origen: 'simulado', area: 'Tecnología', prioridad: 'Alta' });
    // El análisis no sobrescribe la decisión del usuario.
    expect(r.body.prioridad).toBe('Media');
    await http().delete(`/api/solicitudes/${r.body.id}`).set('Cookie', cookie);
  });

  it('título solo con espacios → 400 con detalle en titulo', async () => {
    const r = await http().post('/api/solicitudes').set('Cookie', cookie).send({ ...nueva, titulo: '   ' });
    expect(r.status).toBe(400);
    expect(r.body.detalles[0].campo).toBe('titulo');
  });

  it('longitudes máximas → 400', async () => {
    const r = await http()
      .post('/api/solicitudes')
      .set('Cookie', cookie)
      .send({ ...nueva, titulo: 'a'.repeat(121), descripcion: 'b'.repeat(2001) });
    expect(r.status).toBe(400);
    const campos = r.body.detalles.map((d: { campo: string }) => d.campo);
    expect(campos).toEqual(expect.arrayContaining(['titulo', 'descripcion']));
  });

  it('área fuera de catálogo → 400', async () => {
    const r = await http().post('/api/solicitudes').set('Cookie', cookie).send({ ...nueva, area: 'Ventas' });
    expect(r.status).toBe(400);
  });

  it('no permite fijar estado ni creador al crear', async () => {
    const r = await http()
      .post('/api/solicitudes')
      .set('Cookie', cookie)
      .send({ ...nueva, estado: 'Resuelta' });
    expect(r.status).toBe(400);
  });

  it('filtro con valor fuera de catálogo → 400', async () => {
    const r = await http().get('/api/solicitudes?estado=Cerrada').set('Cookie', cookie);
    expect(r.status).toBe(400);
  });

  it('filtra por área y estado', async () => {
    const r = await http().get('/api/solicitudes?area=Finanzas&estado=Pendiente').set('Cookie', cookie);
    expect(r.status).toBe(200);
    expect(r.body.items.length).toBeGreaterThan(0);
    expect(r.body.total).toBe(r.body.items.length);
    for (const s of r.body.items) expect(s).toMatchObject({ area: 'Finanzas', estado: 'Pendiente' });
  });

  describe('paginación', () => {
    it('por defecto: página 1, 10 por página, con total', async () => {
      const r = await http().get('/api/solicitudes').set('Cookie', cookie);
      expect(r.status).toBe(200);
      expect(r.body).toMatchObject({ pagina: 1, porPagina: 10 });
      expect(r.body.total).toBeGreaterThanOrEqual(6);
      expect(r.body.items.length).toBe(Math.min(10, r.body.total));
    });

    it('páginas distintas devuelven solicitudes distintas en orden', async () => {
      const todas = (await http().get('/api/solicitudes?porPagina=100').set('Cookie', cookie)).body.items.map(
        (s: { id: string }) => s.id,
      );
      const p1 = await http().get('/api/solicitudes?pagina=1&porPagina=2').set('Cookie', cookie);
      const p2 = await http().get('/api/solicitudes?pagina=2&porPagina=2').set('Cookie', cookie);
      expect(p1.body.items.map((s: { id: string }) => s.id)).toEqual(todas.slice(0, 2));
      expect(p2.body.items.map((s: { id: string }) => s.id)).toEqual(todas.slice(2, 4));
      expect(p2.body).toMatchObject({ pagina: 2, porPagina: 2, total: todas.length });
    });

    it('la paginación respeta los filtros en el total', async () => {
      const r = await http().get('/api/solicitudes?area=Finanzas&porPagina=1').set('Cookie', cookie);
      expect(r.body.items.length).toBe(1);
      expect(r.body.total).toBeGreaterThanOrEqual(2);
    });

    it('página fuera de rango → lista vacía con el total real', async () => {
      const r = await http().get('/api/solicitudes?pagina=999').set('Cookie', cookie);
      expect(r.status).toBe(200);
      expect(r.body.items).toEqual([]);
      expect(r.body.total).toBeGreaterThan(0);
    });

    it.each([['pagina=0'], ['pagina=-1'], ['pagina=abc'], ['porPagina=0'], ['porPagina=101'], ['pagina=1.5']])(
      '%s → 400',
      async (q) => {
        const r = await http().get(`/api/solicitudes?${q}`).set('Cookie', cookie);
        expect(r.status).toBe(400);
      },
    );
  });

  it('indicadores → total y pendientes', async () => {
    const r = await http().get('/api/solicitudes/indicadores').set('Cookie', cookie);
    expect(r.status).toBe(200);
    expect(typeof r.body.total).toBe('number');
    expect(r.body.pendientes).toBeLessThanOrEqual(r.body.total);
  });

  it('id no uuid → 400; uuid inexistente → 404', async () => {
    expect((await http().get('/api/solicitudes/no-uuid').set('Cookie', cookie)).status).toBe(400);
    const r = await http().get('/api/solicitudes/00000000-0000-4000-8000-000000000000').set('Cookie', cookie);
    expect(r.status).toBe(404);
    expect(r.body.message).toBe('Solicitud no encontrada');
  });

  it('detalle, edición, re-análisis y eliminación', async () => {
    const c = await http().post('/api/solicitudes').set('Cookie', cookie).send(nueva);
    const id = c.body.id as string;

    const d = await http().get(`/api/solicitudes/${id}`).set('Cookie', cookie);
    expect(d.status).toBe(200);
    expect(d.body.analisis.origen).toBe('simulado');
    expect(d.body.notificaciones).toEqual([]);

    const p = await http().patch(`/api/solicitudes/${id}`).set('Cookie', cookie).send({ estado: 'En curso' });
    expect(p.status).toBe(200);
    expect(p.body.estado).toBe('En curso');
    expect(new Date(p.body.updatedAt).getTime()).toBeGreaterThan(new Date(p.body.createdAt).getTime());

    const bad = await http().patch(`/api/solicitudes/${id}`).set('Cookie', cookie).send({ estado: 'Cerrada' });
    expect(bad.status).toBe(400);

    const a = await http().post(`/api/solicitudes/${id}/analisis`).set('Cookie', cookie);
    expect(a.status).toBe(201);
    expect(a.body.origen).toBe('simulado');

    expect((await http().delete(`/api/solicitudes/${id}`).set('Cookie', cookie)).status).toBe(204);
    expect((await http().get(`/api/solicitudes/${id}`).set('Cookie', cookie)).status).toBe(404);
    expect((await http().delete(`/api/solicitudes/${id}`).set('Cookie', cookie)).status).toBe(404);
  });

  it('PATCH sin cambios reales no modifica updatedAt', async () => {
    const c = await http().post('/api/solicitudes').set('Cookie', cookie).send(nueva);
    const id = c.body.id as string;
    const antes = (await http().get(`/api/solicitudes/${id}`).set('Cookie', cookie)).body.updatedAt;
    const vacio = await http().patch(`/api/solicitudes/${id}`).set('Cookie', cookie).send({});
    expect(vacio.status).toBe(200);
    expect(vacio.body.updatedAt).toBe(antes);
    const iguales = await http()
      .patch(`/api/solicitudes/${id}`)
      .set('Cookie', cookie)
      .send({ titulo: nueva.titulo, area: nueva.area, prioridad: nueva.prioridad, estado: 'Pendiente' });
    expect(iguales.status).toBe(200);
    expect(iguales.body.updatedAt).toBe(antes);
    await http().delete(`/api/solicitudes/${id}`).set('Cookie', cookie);
  });

  it('PATCH con campos null → 400 (no 500)', async () => {
    const c = await http().post('/api/solicitudes').set('Cookie', cookie).send(nueva);
    const id = c.body.id as string;
    for (const campo of ['titulo', 'descripcion', 'area', 'prioridad', 'estado']) {
      const r = await http().patch(`/api/solicitudes/${id}`).set('Cookie', cookie).send({ [campo]: null });
      expect([campo, r.status]).toEqual([campo, 400]);
    }
    await http().delete(`/api/solicitudes/${id}`).set('Cookie', cookie);
  });

  it('el HTML se guarda como texto literal', async () => {
    const html = '<script>alert(1)</script>';
    const c = await http().post('/api/solicitudes').set('Cookie', cookie).send({ ...nueva, titulo: html });
    expect(c.status).toBe(201);
    expect(c.body.titulo).toBe(html);
    await http().delete(`/api/solicitudes/${c.body.id}`).set('Cookie', cookie);
  });
});
