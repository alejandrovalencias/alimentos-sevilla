import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const COOKIE_AUTH = 'cookie';

/** Documentación OpenAPI: interfaz en /api/docs y JSON en /api/docs-json. Desactivada en producción. */
export function configurarSwagger(app: INestApplication): void {
  if (process.env.NODE_ENV === 'production') return;
  const config = new DocumentBuilder()
    .setTitle('Alimentos Sevilla — API de solicitudes')
    .setDescription(
      [
        'API del sistema de gestión de solicitudes internas.',
        '',
        '**Autenticación:** ejecuta `POST /api/auth/login` (usuario demo `demo@sevilla.local` / `Demo1234!`).',
        'La sesión queda en la cookie httpOnly `access_token` y el navegador la envía en las siguientes llamadas.',
        '',
        '**Errores:** siempre con el formato `{ statusCode, error, message, detalles? }`, sin trazas internas.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addCookieAuth('access_token', { type: 'apiKey', in: 'cookie', name: 'access_token' }, COOKIE_AUTH)
    .build();
  const documento = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documento, {
    jsonDocumentUrl: 'api/docs-json',
    customSiteTitle: 'API | Alimentos Sevilla',
    swaggerOptions: { withCredentials: true, docExpansion: 'list', tagsSorter: 'alpha' },
  });
}
