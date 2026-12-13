import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { Prioridad } from '../common/catalogos';
import { NotificacionError, NotificacionesClient } from './notificaciones.client';

const payload = { solicitud_id: 'SOL-001', titulo: 'Error de facturación', prioridad: Prioridad.Alta };

/** Levanta un servidor HTTP real en un puerto libre con el handler dado. */
async function servidor(handler: Parameters<typeof createServer>[1]): Promise<{ url: string; server: Server }> {
  const server = createServer(handler);
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${port}`, server };
}

function responder(status: number, body: unknown) {
  return servidor((req, res) => {
    let datos = '';
    req.on('data', (c) => (datos += c));
    req.on('end', () => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    });
  });
}

describe('NotificacionesClient', () => {
  const abiertos: Server[] = [];
  afterEach(() => abiertos.splice(0).forEach((s) => s.close()));

  it('201 válido → devuelve id y estado', async () => {
    const { url, server } = await responder(201, { id: 'NOT-001', estado: 'recibida' });
    abiertos.push(server);
    await expect(new NotificacionesClient(url).enviar(payload)).resolves.toEqual({ id: 'NOT-001', estado: 'recibida' });
  });

  it('envía el cuerpo del contrato como JSON a POST /notificaciones', async () => {
    let recibido: { method?: string; url?: string; tipo?: string; body?: unknown } = {};
    const { url, server } = await servidor((req, res) => {
      let datos = '';
      req.on('data', (c) => (datos += c));
      req.on('end', () => {
        recibido = { method: req.method, url: req.url, tipo: req.headers['content-type'], body: JSON.parse(datos) };
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end('{"id":"NOT-009","estado":"recibida"}');
      });
    });
    abiertos.push(server);
    await new NotificacionesClient(url).enviar(payload);
    expect(recibido).toMatchObject({ method: 'POST', url: '/notificaciones', body: payload });
    expect(recibido.tipo).toContain('application/json');
  });

  it('201 con cuerpo malformado → invalida', async () => {
    const { url, server } = await responder(201, { id: '', estado: 'recibida' });
    abiertos.push(server);
    await expect(new NotificacionesClient(url).enviar(payload)).rejects.toMatchObject({ tipo: 'invalida' });
  });

  it('201 con id de más de 40 caracteres → invalida (no rompe el registro)', async () => {
    const { url, server } = await responder(201, { id: 'N'.repeat(41), estado: 'recibida' });
    abiertos.push(server);
    await expect(new NotificacionesClient(url).enviar(payload)).rejects.toMatchObject({ tipo: 'invalida' });
  });

  it('200 en lugar de 201 → invalida', async () => {
    const { url, server } = await responder(200, { id: 'NOT-001', estado: 'recibida' });
    abiertos.push(server);
    await expect(new NotificacionesClient(url).enviar(payload)).rejects.toMatchObject({ tipo: 'invalida' });
  });

  it('400 del servicio → rechazada', async () => {
    const { url, server } = await responder(400, { error: 'datos_invalidos' });
    abiertos.push(server);
    await expect(new NotificacionesClient(url).enviar(payload)).rejects.toMatchObject({ tipo: 'rechazada' });
  });

  it('servicio detenido → caido', async () => {
    const { url, server } = await responder(201, {});
    await new Promise((r) => server.close(r));
    await expect(new NotificacionesClient(url).enviar(payload)).rejects.toMatchObject({ tipo: 'caido' });
  });

  it('servicio que no responde → timeout dentro del límite', async () => {
    const { url, server } = await servidor(() => undefined); // nunca responde
    abiertos.push(server);
    const inicio = Date.now();
    const e = await new NotificacionesClient(url, 300).enviar(payload).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(NotificacionError);
    expect((e as NotificacionError).tipo).toBe('timeout');
    expect(Date.now() - inicio).toBeLessThan(2000);
    server.closeAllConnections();
  });

  it('timeout por defecto es 5000 ms', () => {
    expect(new NotificacionesClient('http://x').timeoutMs).toBe(5000);
  });
});
