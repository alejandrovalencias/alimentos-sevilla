import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, describe, it } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { cargarEnv } from '../src/env.js';

cargarEnv();
const SERVIDOR = resolve(dirname(fileURLToPath(import.meta.url)), '../src/server.js');
const clientes = [];

/** Lanza el servidor real por stdio, como lo haría Claude Code, con las credenciales dadas. */
async function conectar(email, password) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [SERVIDOR],
    env: { ...process.env, MCP_EMAIL: email, MCP_PASSWORD: password },
    stderr: 'ignore',
  });
  const client = new Client({ name: 'prueba', version: '1.0.0' });
  await client.connect(transport);
  clientes.push(client);
  return client;
}

describe('Servidor MCP (stdio, cliente oficial del SDK)', () => {
  after(async () => {
    for (const c of clientes) await c.close();
  });

  it('expone exactamente una herramienta, de solo lectura', async () => {
    const c = await conectar(process.env.SEED_DEMO_EMAIL, process.env.SEED_DEMO_PASSWORD);
    const { tools } = await c.listTools();
    assert.deepEqual(tools.map((t) => t.name), ['consultar_solicitudes_pendientes']);
    assert.equal(tools[0].annotations?.readOnlyHint, true);
    assert.deepEqual(Object.keys(tools[0].inputSchema.properties).sort(), ['area', 'limite', 'prioridad']);
  });

  it('con credenciales válidas devuelve las pendientes (texto + datos estructurados)', async () => {
    const c = await conectar(process.env.SEED_DEMO_EMAIL, process.env.SEED_DEMO_PASSWORD);
    const r = await c.callTool({ name: 'consultar_solicitudes_pendientes', arguments: { limite: 5 } });
    assert.ok(!r.isError);
    assert.match(r.content[0].text, /solicitud(es)? pendiente/i);
    assert.ok(r.structuredContent.solicitudes.length <= 5);
    for (const s of r.structuredContent.solicitudes) assert.equal(s.estado, 'Pendiente');
  });

  it('sin credenciales válidas → acceso denegado, sin datos', async () => {
    const c = await conectar(process.env.SEED_DEMO_EMAIL, 'clave-incorrecta');
    const r = await c.callTool({ name: 'consultar_solicitudes_pendientes', arguments: {} });
    assert.equal(r.isError, true);
    assert.match(r.content[0].text, /Acceso denegado/);
    assert.equal(r.structuredContent, undefined);
  });

  it('valida los argumentos (área fuera de catálogo)', async () => {
    const c = await conectar(process.env.SEED_DEMO_EMAIL, process.env.SEED_DEMO_PASSWORD);
    const r = await c.callTool({ name: 'consultar_solicitudes_pendientes', arguments: { area: 'Ventas' } }).catch((e) => ({ isError: true, content: [{ text: String(e) }] }));
    assert.equal(r.isError, true);
  });
});
