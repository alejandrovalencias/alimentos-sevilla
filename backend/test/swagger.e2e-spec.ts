import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { crearAppPrueba } from './helpers';

interface OpenApi {
  info: { title: string };
  paths: Record<string, Record<string, { summary?: string; responses: Record<string, unknown> }>>;
  components: { securitySchemes: Record<string, { type: string; in: string; name: string }>; schemas: Record<string, { properties?: Record<string, unknown> }> };
}

describe('Documentación OpenAPI / Swagger (e2e)', () => {
  let app: INestApplication;
  let doc: OpenApi;

  beforeAll(async () => {
    app = await crearAppPrueba();
    doc = (await request(app.getHttpServer()).get('/api/docs-json')).body;
  });
  afterAll(async () => {
    await app.close();
  });

  it('sirve la interfaz de Swagger sin sesión', async () => {
    const r = await request(app.getHttpServer()).get('/api/docs');
    expect([200, 301]).toContain(r.status);
  });

  it('documenta todos los endpoints con resumen', () => {
    const esperados: [string, string][] = [
      ['/api/auth/login', 'post'],
      ['/api/auth/logout', 'post'],
      ['/api/auth/me', 'get'],
      ['/api/solicitudes', 'get'],
      ['/api/solicitudes', 'post'],
      ['/api/solicitudes/indicadores', 'get'],
      ['/api/solicitudes/{id}', 'get'],
      ['/api/solicitudes/{id}', 'patch'],
      ['/api/solicitudes/{id}', 'delete'],
      ['/api/solicitudes/{id}/analisis', 'post'],
      ['/api/solicitudes/{id}/historial', 'get'],
      ['/api/solicitudes/{id}/notificaciones', 'post'],
      ['/api/notificaciones', 'get'],
      ['/api/notificaciones/indicadores', 'get'],
      ['/api/analisis/modo', 'get'],
      ['/api/usuarios', 'get'],
      ['/api/usuarios', 'post'],
      ['/api/usuarios/{id}/password', 'patch'],
    ];
    for (const [ruta, metodo] of esperados) {
      expect(doc.paths[ruta]?.[metodo]?.summary).toBeTruthy();
    }
  });

  it('autenticación por cookie access_token', () => {
    expect(Object.values(doc.components.securitySchemes)).toContainEqual(
      expect.objectContaining({ type: 'apiKey', in: 'cookie', name: 'access_token' }),
    );
  });

  it('errores documentados en los endpoints críticos', () => {
    expect(Object.keys(doc.paths['/api/solicitudes']['post'].responses)).toEqual(expect.arrayContaining(['201', '400', '401']));
    expect(Object.keys(doc.paths['/api/solicitudes/{id}/notificaciones']['post'].responses)).toEqual(
      expect.arrayContaining(['201', '404', '502', '503', '504']),
    );
    expect(Object.keys(doc.paths['/api/auth/login']['post'].responses)).toEqual(expect.arrayContaining(['200', '401', '429']));
  });

  it('los DTO exponen sus campos', () => {
    expect(Object.keys(doc.components.schemas.CrearSolicitudDto.properties ?? {})).toEqual(
      expect.arrayContaining(['titulo', 'descripcion', 'area', 'prioridad']),
    );
  });
});
