/**
 * Evidencia de invocación: actúa como cliente MCP (SDK oficial, transporte stdio),
 * lanza el servidor, lista sus herramientas y llama a consultar_solicitudes_pendientes.
 * Uso: npm run invocar [-- area=Tecnología prioridad=Alta limite=5]
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const servidor = resolve(dirname(fileURLToPath(import.meta.url)), '../src/server.js');
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.split('=');
    return [k, k === 'limite' ? Number(v) : v];
  }),
);

const client = new Client({ name: 'cliente-evidencia', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [servidor], env: { ...process.env }, stderr: 'ignore' }));

const { tools } = await client.listTools();
console.log('== tools/list');
for (const t of tools) {
  console.log(`- ${t.name} (readOnlyHint: ${t.annotations?.readOnlyHint}) · argumentos: ${Object.keys(t.inputSchema.properties).join(', ')}`);
}

console.log(`\n== tools/call consultar_solicitudes_pendientes ${JSON.stringify(args)}`);
const r = await client.callTool({ name: 'consultar_solicitudes_pendientes', arguments: args });
console.log(r.isError ? `ERROR: ${r.content[0].text}` : r.content[0].text);
await client.close();
