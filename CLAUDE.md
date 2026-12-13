# CLAUDE.md

Guía para trabajar en este repositorio con Claude Code (o cualquier asistente de IA).

## Qué es

Prueba técnica Full Stack para **Alimentos Sevilla**: gestión de solicitudes internas con
análisis de IA **simulado** (reglas locales) y envío HTTP a un **servicio de notificaciones
independiente**. Todo debe funcionar **en local, sin cuentas ni claves externas**.

## Estructura

| Carpeta | Qué contiene | Puerto |
|---|---|---|
| `backend/` | NestJS 11 (CommonJS + Jest) + TypeORM sobre PostgreSQL. Prefijo `/api` | 3000 |
| `frontend/` | React 19 + Vite + MUI + React Router + react-hook-form + axios. Proxy `/api` → 3000 | 5173 |
| `notificaciones/` | Express 5: sistema externo simulado (`POST /notificaciones`) | 4001 |
| `e2e-ui/` | Recorrido de interfaz con Playwright (navegador real) | — |
| `mcp/` | Servidor MCP (stdio): herramienta `consultar_solicitudes_pendientes`, solo lectura | — |
| `docs/` | Verificación, evidencias de IA, peticiones HTTP, diseño y plan (`docs/superpowers/`) | — |

Docker: `docker-compose.yml` + `Dockerfile` en backend, frontend (nginx con proxy `/api`) y
notificaciones; solo sobrescribe hosts de red. El backend arranca con `crear-bd` (crea la BD si no existe) +
migraciones + `seed --si-vacio`.
`API_HOST`/`TRUST_PROXY` controlan la escucha y la IP real detrás de nginx.

Un **único `.env` en la raíz** (copiar de `.env.example`) lo leen backend y notificaciones.
PostgreSQL corre en Docker (`docker compose up -d postgres`).

## Comandos

```bash
# Backend (desde backend/)
npm run start:dev          # API en modo watch
npm test                   # unitarias (Jest)
npm run test:e2e           # e2e contra la BD local (en serie: comparten la BD)
npm run migration:run      # aplicar migraciones
npm run seed               # usuario demo + 6 solicitudes (borra los datos)
npm run db:reset           # schema:drop + migraciones + seed
npx tsc --noEmit           # chequeo de tipos

# Frontend (desde frontend/)
npm run dev                # Vite en 5173
npm run build              # tsc -b + build (sirve de chequeo de tipos)

# Notificaciones (desde notificaciones/)
npm start                  # 127.0.0.1:4001
npm test

# MCP (desde mcp/): npm test · npm run invocar · npm start (stdio)

# Todo con Docker (desde la raíz): app en http://localhost:8080
docker compose up -d --build
docker compose stop notificaciones   # prueba del fallo; luego: docker compose start notificaciones

# Recorrido de UI (desde e2e-ui/): requiere db:reset, API y frontend arriba y
# el servicio de notificaciones DETENIDO (el script lo arranca/detiene)
npm run recorrido
```

Usuarios demo: admin `demo@sevilla.local` / `Demo1234!` (`SEED_DEMO_*`) y usuario
`operador@sevilla.local` / `Operador123` (`SEED_USUARIO_*`).

## Arquitectura del backend

- Módulos: `auth`, `usuarios`, `solicitudes`, `analisis`, `notificaciones`, `historial`.
- **Patrón repository**: cada entidad tiene su `*Repository` que envuelve `Repository<T>` de
  TypeORM. Los servicios dependen de esos repositorios, no del ORM.
- **Roles**: `admin` | `usuario` (columna `usuarios.rol`, catálogo `Rol`). El rol va en el JWT;
  `@Roles(Rol.Admin)` + el mismo `JwtAuthGuard` → 403. Solo admin: eliminar solicitudes y
  `GET/POST /api/usuarios` y `PATCH /api/usuarios/:id/password` (restablecer contraseña). El frontend oculta esas opciones (`SoloAdmin`, `esAdmin`).
- **Auth**: JWT en cookie `httpOnly` (`access_token`). `JwtAuthGuard` es global; las rutas
  públicas llevan `@Public()`. El usuario se obtiene con `@UsuarioActual()`, **nunca del body**.
  Login limitado por IP con `@nestjs/throttler` (`LOGIN_MAX_INTENTOS`, `LOGIN_VENTANA_SEG`).
- **Validación**: DTOs con `class-validator`; `ValidationPipe` global con `whitelist` +
  `forbidNonWhitelisted`. Para campos opcionales que no deben aceptar `null` se usa
  `ValidateIf(v !== undefined)`, no `@IsOptional`.
- **Errores**: `HttpExceptionFilter` devuelve `{ statusCode, error, message, detalles? }` en
  español y nunca trazas.
- **Análisis IA**: interfaz `AnalisisProvider` (token `ANALISIS_PROVIDER`). `AI_MODE=simulado`
  (por defecto) usa `SimuladoProvider`; `AI_MODE=openai` + `OPENAI_API_KEY` usa `OpenAIProvider`
  (API Responses, esquema estricto, texto del usuario delimitado como datos) con el simulado
  como respaldo (`ANALISIS_RESPALDO`). Las pruebas fuerzan `AI_MODE=simulado`. **Nunca** poner
  una clave en `.env.example`, código o logs. `impacto` ≤ 50 y `accion_recomendada` ≤ 400
  caracteres (`MAX_IMPACTO`, `MAX_ACCION`; `recortarTexto` recorta en palabra completa antes de
  validar). El modo activo se expone en `GET /api/analisis/modo`; en la interfaz se identifica
  por la etiqueta de cada análisis. Toda salida pasa por `validarAnalisis` antes de guardarse. El análisis
  **solo sugiere**: nunca modifica la solicitud.
- **Notificaciones**: `NotificacionesClient` (axios, timeout 5000 ms, valida la respuesta) →
  502/503/504 según el fallo. Cada intento se guarda (`enviada`/`fallida`) **antes** de responder.
- **Historial**: `historial_solicitudes` registra quién, qué y cuándo (cambios antes/después).
  Sin FK a `solicitudes` a propósito, para conservar la traza tras eliminar.
- **Swagger**: `src/swagger.ts` (UI en `/api/docs`, JSON en `/api/docs-json`, desactivado en
  producción). Los DTO llevan `@ApiProperty` explícito (el plugin no funciona con ts-jest +
  `isolatedModules`); cada endpoint, `@ApiOperation` y sus respuestas (`common/swagger-respuestas.ts`).
  Al añadir un endpoint, documentarlo y añadirlo a `test/swagger.e2e-spec.ts`.
- **Paginación**: `PaginacionDto` (`pagina`, `porPagina` 1–100) y respuesta
  `{ items, total, pagina, porPagina }`.

## Convenciones

- Textos de la interfaz, mensajes de error y nombres de dominio **en español**.
- Catálogos (áreas, estados, prioridades, categorías) en `backend/src/common/catalogos.ts` y
  copiados en `frontend/src/types.ts`: cambiar ambos a la vez.
- Todas las tablas tienen `createdAt`/`updatedAt` (`BaseEntity`).
- Esquema **solo por migraciones** (`synchronize: false`). Las migraciones se escriben/revisan a
  mano (las generadas duplicaban enums).
- Fechas en los listados (Solicitudes › Creada y Notificaciones › Fecha y hora): `dd-mm-aaaa HH:mm`
  (24 h) con `fechaHoraCorta` de `frontend/src/utils/fecha.ts`.
- Frontend: nunca `dangerouslySetInnerHTML`; los límites de longitud del formulario
  (`LIMITES` en `SolicitudFormPage.tsx`) deben coincidir con los DTO.
- Colores de marca en `frontend/src/theme.ts` (azul del logo `#174577`). El logo
  (`frontend/public/marca/`) es propiedad de Alimentos Sevilla, usado solo para la prueba.

## Flujo de trabajo

- Pruebas primero (TDD): escribir la prueba, verla fallar, implementar, verla pasar.
- Tras cambios en backend: `npx tsc --noEmit && npm test && npm run test:e2e`.
- Tras cambios en frontend: `npm run build` y revisar en el navegador (escritorio y 375 px).
- Commits pequeños y descriptivos en español, uno por cambio.
- No subir `.env`, `node_modules`, `dist` ni el PDF del enunciado (están en `.gitignore`).
