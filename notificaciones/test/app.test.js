const request = require('supertest');
const { crearApp } = require('../src/app');

const valido = { solicitud_id: 'SOL-001', titulo: 'Error de facturación', prioridad: 'Alta' };

test('201 con id incremental por notificación', async () => {
  const app = crearApp();
  const r1 = await request(app).post('/notificaciones').send(valido);
  expect(r1.status).toBe(201);
  expect(r1.body).toEqual({ id: 'NOT-001', estado: 'recibida' });
  const r2 = await request(app).post('/notificaciones').send(valido);
  expect(r2.body.id).toBe('NOT-002');
});

test.each([
  ['falta solicitud_id', { titulo: 'x', prioridad: 'Alta' }],
  ['solicitud_id solo espacios', { solicitud_id: '  ', titulo: 'x', prioridad: 'Alta' }],
  ['titulo vacío', { solicitud_id: 'SOL-1', titulo: '', prioridad: 'Alta' }],
  ['prioridad fuera de catálogo', { solicitud_id: 'SOL-1', titulo: 'x', prioridad: 'Urgente' }],
  ['solicitud_id no es texto', { solicitud_id: 1, titulo: 'x', prioridad: 'Alta' }],
  ['falta prioridad', { solicitud_id: 'SOL-1', titulo: 'x' }],
])('400 datos_invalidos: %s', async (_caso, body) => {
  const r = await request(crearApp()).post('/notificaciones').send(body);
  expect(r.status).toBe(400);
  expect(r.body).toEqual({ error: 'datos_invalidos' });
});

test('JSON malformado → 400 datos_invalidos', async () => {
  const r = await request(crearApp())
    .post('/notificaciones')
    .set('Content-Type', 'application/json')
    .send('{mal');
  expect(r.status).toBe(400);
  expect(r.body).toEqual({ error: 'datos_invalidos' });
});

test('cuerpo que no es JSON → 400 datos_invalidos', async () => {
  const r = await request(crearApp()).post('/notificaciones').type('text').send('hola');
  expect(r.status).toBe(400);
  expect(r.body).toEqual({ error: 'datos_invalidos' });
});

test('una petición inválida no consume id', async () => {
  const app = crearApp();
  await request(app).post('/notificaciones').send({});
  const r = await request(app).post('/notificaciones').send(valido);
  expect(r.body.id).toBe('NOT-001');
});

test('GET /health → 200', async () => {
  const r = await request(crearApp()).get('/health');
  expect(r.status).toBe(200);
});
