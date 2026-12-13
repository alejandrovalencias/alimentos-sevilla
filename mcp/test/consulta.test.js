import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { autenticar, consultarPendientes, crearPool } from '../src/consulta.js';
import { cargarEnv } from '../src/env.js';

cargarEnv();
const DEMO = { email: process.env.SEED_DEMO_EMAIL, password: process.env.SEED_DEMO_PASSWORD };

describe('consulta (acceso a datos)', () => {
  let pool;
  before(() => {
    pool = crearPool(process.env);
  });
  after(async () => {
    await pool.end();
  });

  it('autentica al usuario demo con su contraseña', async () => {
    const u = await autenticar(pool, DEMO.email, DEMO.password);
    assert.equal(u.email, DEMO.email);
    assert.equal(u.password_hash, undefined, 'nunca devuelve el hash');
  });

  it('rechaza contraseña incorrecta, email inexistente y credenciales vacías', async () => {
    assert.equal(await autenticar(pool, DEMO.email, 'otra-clave'), null);
    assert.equal(await autenticar(pool, 'nadie@sevilla.local', 'x'), null);
    assert.equal(await autenticar(pool, '', ''), null);
  });

  it('devuelve solo solicitudes Pendiente, más recientes primero', async () => {
    const r = await consultarPendientes(pool, { limite: 50 });
    assert.ok(r.total >= r.solicitudes.length);
    for (const s of r.solicitudes) assert.equal(s.estado, 'Pendiente');
    const fechas = r.solicitudes.map((s) => new Date(s.creada).getTime());
    assert.deepEqual([...fechas].sort((a, b) => b - a), fechas);
  });

  it('aplica filtros y límite', async () => {
    const r = await consultarPendientes(pool, { area: 'Tecnología', limite: 1 });
    assert.ok(r.solicitudes.length <= 1);
    for (const s of r.solicitudes) assert.equal(s.area, 'Tecnología');
  });

  it('la conexión es de solo lectura: Postgres rechaza escrituras', async () => {
    await assert.rejects(pool.query("UPDATE solicitudes SET titulo = titulo WHERE false"), /read-only/);
  });
});
