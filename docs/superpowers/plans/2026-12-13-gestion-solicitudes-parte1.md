# Gestión de solicitudes — Parte 1 (mínimos) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** App local de gestión de solicitudes (NestJS + React/MUI + Postgres) con análisis simulado y servicio de notificaciones independiente, cumpliendo los mínimos de la prueba.

**Architecture:** Monorepo con tres procesos: `backend/` (NestJS, `/api`, puerto 3000, TypeORM + patrón repository), `frontend/` (React + Vite 5173 con proxy `/api`), `notificaciones/` (Express 127.0.0.1:4001). Postgres 16 en Docker. Un `.env` en la raíz.

**Tech Stack:** Node 24, NestJS 11, TypeORM 0.3 + pg, class-validator, @nestjs/jwt, bcrypt, cookie-parser, helmet, axios, Jest + supertest; React 19 + Vite + MUI + axios + react-router + react-hook-form; Express 5.

**Spec:** `docs/superpowers/specs/2026-12-13-gestion-solicitudes-design.md`

## Global Constraints

- Todo funciona en local sin cuentas ni claves; `AI_MODE=simulado` por defecto.
- Catálogos exactos: Áreas `Tecnología`, `Finanzas`, `Recursos Humanos`, `Operaciones`; Estados `Pendiente`, `En curso`, `Resuelta`; Prioridades `Baja`, `Media`, `Alta`; Categorías `Incidente tecnológico`, `Solicitud financiera`, `Gestión de personal`, `Requerimiento operativo`, `Consulta general`.
- Todas las entidades: `@CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt` y `@UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt`.
- `synchronize: false`; esquema solo por migraciones.
- Contrato notificaciones literal: `POST /notificaciones` → 201 `{"id":"NOT-001","estado":"recibida"}` / 400 `{"error":"datos_invalidos"}`; timeout backend 5000 ms.
- Errores API: `{ statusCode, error, message, detalles? }`, nunca trazas.
- Sin `dangerouslySetInnerHTML`. Sin secretos en repo/logs/navegador.
- Textos de UI en español. Commit al final de cada tarea.

## Review Focus

1. Título/descr. solo con espacios → se recorta y falla la longitud mínima (400), no se guarda vacío. Test en Task 5.
2. Filtro con valor fuera de catálogo (`?estado=Cerrada`) o `:id` no-uuid → 400 legible, no 500. Test en Task 5.
3. Servicio de notificaciones responde 201 con cuerpo malformado → 502 y registro `fallida`, la UI no muestra éxito. Test en Task 6.
4. Doble clic en "Enviar notificación" → botón deshabilitado mientras hay petición en vuelo (Task 9, verificación manual).
5. Texto con `<script>`/HTML en título o descripción → se guarda tal cual y se muestra como texto literal (Task 9 manual; Task 4 test que el simulado no falla con HTML).

---

### Task 1: Infraestructura, backend base, entidades, migración y seed

**Files:**
- Create: `docker-compose.yml` (servicio `postgres:16`, puerto `${DB_PORT}:5432`, volumen `pgdata`), `.env.example`
- Create: `backend/` vía `npx @nestjs/cli new backend --package-manager npm --skip-git`
- Create: `backend/src/config/env.ts`, `backend/src/database/data-source.ts`, `backend/src/database/database.module.ts`
- Create: `backend/src/common/catalogos.ts`
- Create: `backend/src/usuarios/usuario.entity.ts`, `backend/src/solicitudes/solicitud.entity.ts`, `backend/src/analisis/analisis.entity.ts`, `backend/src/notificaciones/notificacion.entity.ts`
- Create: `backend/src/database/migrations/<ts>-Inicial.ts` (generada), `backend/src/database/seed.ts`

**Interfaces:**
- Produces: `enum Area`, `enum Estado`, `enum Prioridad`, `enum Categoria` (valores = strings del catálogo) y arrays `AREAS`, `ESTADOS`, `PRIORIDADES`, `CATEGORIAS` en `common/catalogos.ts`.
- Produces entidades: `Usuario {id, email, nombre, passwordHash, createdAt, updatedAt}`, `Solicitud {id, codigo, titulo, descripcion, area, estado, prioridad, creadoPor: Usuario, creadoPorId, analisis: AnalisisIa[], notificaciones: Notificacion[], createdAt, updatedAt}`, `AnalisisIa {id, solicitudId, categoria, area, prioridad, impacto, accionRecomendada, origen: 'simulado'|'openai', modelo: string|null, ...}`, `Notificacion {id, solicitudId, resultado: 'enviada'|'fallida', idExterno: string|null, detalleError: string|null, ...}`. Tablas `usuarios`, `solicitudes`, `analisis_ia`, `notificaciones`; FKs con `onDelete: 'CASCADE'`.
- Produces scripts npm: `migration:generate`, `migration:run`, `migration:revert`, `seed`, `db:reset`.

`.env.example`:
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=sevilla
DB_PASSWORD=sevilla_local
DB_NAME=sevilla_food
JWT_SECRET=cambia-esto-por-un-valor-largo-aleatorio
JWT_EXPIRES_IN=8h
PORT=3000
NOTIFICACIONES_URL=http://127.0.0.1:4001
NOTIF_HOST=127.0.0.1
NOTIF_PORT=4001
AI_MODE=simulado
SEED_DEMO_EMAIL=demo@sevilla.local
SEED_DEMO_PASSWORD=Demo1234!
```

- [ ] **Step 1:** Crear `.env.example`, copiar a `.env`, `docker compose up -d postgres`. Verificar: `docker compose ps` muestra postgres `healthy` (healthcheck `pg_isready`).
- [ ] **Step 2:** Scaffold Nest; instalar `@nestjs/typeorm typeorm pg @nestjs/config class-validator class-transformer bcrypt cookie-parser helmet @nestjs/jwt axios` y dev `@types/bcrypt @types/cookie-parser ts-node`. `ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../.env', '.env'] })`.
- [ ] **Step 3:** Entidades + `data-source.ts` (exporta `AppDataSource` con `synchronize:false`, `migrations: [__dirname + '/migrations/*{.ts,.js}']`). Columna `codigo` con default `'SOL-' || lpad(nextval('solicitud_codigo_seq')::text, 3, '0')`; la secuencia se crea en la migración (añadir a mano tras generar).
- [ ] **Step 4:** `npm run migration:generate -- src/database/migrations/Inicial` y `npm run migration:run`. Verificar: `docker compose exec postgres psql -U sevilla -d sevilla_food -c "\dt"` lista las 4 tablas + `migrations`.
- [ ] **Step 5:** `seed.ts`: borra en orden (notificaciones, analisis_ia, solicitudes, usuarios), reinicia la secuencia, crea usuario demo (bcrypt 10 rondas) y 6 solicitudes cubriendo 4 áreas/3 estados/3 prioridades, cada una con un análisis `origen='simulado'` (en Task 4 se reemplaza por el provider real; aquí valores fijos). `db:reset` = `migration:revert` hasta vacío no es trivial → usar `typeorm schema:drop` + `migration:run` + `seed`.
- [ ] **Step 6:** `npm run db:reset` dos veces seguidas. Verificar: `SELECT codigo FROM solicitudes ORDER BY codigo` devuelve `SOL-001`..`SOL-006` ambas veces.
- [ ] **Step 7:** Commit `feat(backend): base NestJS, entidades, migración inicial y seed`.

### Task 2: Servicio de notificaciones independiente

**Files:**
- Create: `notificaciones/package.json`, `notificaciones/src/app.js` (exporta `crearApp()`), `notificaciones/src/server.js`, `notificaciones/test/app.test.js`

**Interfaces:**
- Produces: proceso HTTP en `${NOTIF_HOST}:${NOTIF_PORT}`; `npm start`; `crearApp()` con contador propio (cada instancia empieza en 1).

- [ ] **Step 1: Tests (Jest + supertest)**
```js
test('201 y ids incrementales', async () => {
  const app = crearApp();
  const body = { solicitud_id: 'SOL-001', titulo: 'Error de facturación', prioridad: 'Alta' };
  const r1 = await request(app).post('/notificaciones').send(body);
  expect(r1.status).toBe(201); expect(r1.body).toEqual({ id: 'NOT-001', estado: 'recibida' });
  const r2 = await request(app).post('/notificaciones').send(body);
  expect(r2.body.id).toBe('NOT-002');
});
test.each([
  [{ titulo: 'x', prioridad: 'Alta' }],
  [{ solicitud_id: '  ', titulo: 'x', prioridad: 'Alta' }],
  [{ solicitud_id: 'SOL-1', titulo: '', prioridad: 'Alta' }],
  [{ solicitud_id: 'SOL-1', titulo: 'x', prioridad: 'Urgente' }],
  [{ solicitud_id: 1, titulo: 'x', prioridad: 'Alta' }],
])('400 datos_invalidos %#', async (b) => {
  const r = await request(crearApp()).post('/notificaciones').send(b);
  expect(r.status).toBe(400); expect(r.body).toEqual({ error: 'datos_invalidos' });
});
test('JSON malformado → 400 datos_invalidos', async () => {
  const r = await request(crearApp()).post('/notificaciones').set('Content-Type','application/json').send('{mal');
  expect(r.status).toBe(400); expect(r.body).toEqual({ error: 'datos_invalidos' });
});
```
- [ ] **Step 2:** `npm test` → FAIL (no existe `crearApp`).
- [ ] **Step 3:** Implementar con `express.json()` + middleware de error que convierte el error de parseo en 400 `datos_invalidos`; `GET /health`; log `console.log` de cada petición; `server.js` carga `../.env` con `dotenv`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat(notificaciones): servicio simulado con contrato 201/400`.

### Task 3: Auth, guard global, filtro de errores, seguridad base

**Files:**
- Create: `backend/src/usuarios/usuarios.repository.ts`, `usuarios.module.ts`
- Create: `backend/src/auth/{auth.module,auth.controller,auth.service,jwt-auth.guard,public.decorator}.ts`, `backend/src/auth/dto/login.dto.ts`
- Create: `backend/src/common/http-exception.filter.ts`
- Modify: `backend/src/main.ts`, `backend/src/app.module.ts`
- Test: `backend/test/auth.e2e-spec.ts`

**Interfaces:**
- Produces: `UsuariosRepository.findByEmail(email: string): Promise<Usuario|null>`, `findById(id: string)`.
- Produces: `@Public()`; `JwtAuthGuard` global (APP_GUARD) que lee cookie `access_token`, pone `req.user = { id, email, nombre }`; decorador `@UsuarioActual()`.
- Produces: `POST /api/auth/login` 200 `{ usuario: {id,email,nombre} }`, `POST /api/auth/logout` 204, `GET /api/auth/me` 200.
- `main.ts`: `setGlobalPrefix('api')`, `helmet()`, `cookieParser()`, `ValidationPipe({ whitelist:true, forbidNonWhitelisted:true, transform:true })` con `exceptionFactory` que da `detalles: [{campo, mensajes}]`, filtro global.

- [ ] **Step 1: e2e** (usa BD de desarrollo sembrada): login con demo → 200 y `set-cookie` contiene `access_token` y `HttpOnly`; login con contraseña mala → 401 `message: 'Credenciales inválidas'`; login sin email → 400 con `detalles`; `GET /api/auth/me` sin cookie → 401; con cookie → 200 email demo; logout → 204 y cookie expirada.
- [ ] **Step 2:** `npm run test:e2e` → FAIL.
- [ ] **Step 3:** Implementar. Mismo mensaje 401 para email inexistente y contraseña mala. Cookie `{ httpOnly:true, sameSite:'lax', secure: NODE_ENV==='production', maxAge: 8h }`. Filtro: `HttpException` → su status; resto → 500 `message:'Error interno del servidor'` + `Logger.error` sin el body.
- [ ] **Step 4:** `npm run test:e2e` → PASS.
- [ ] **Step 5:** Commit `feat(backend): login/logout con JWT en cookie httpOnly y guard global`.

### Task 4: Análisis simulado + validador

**Files:**
- Create: `backend/src/analisis/{analisis.module,analisis.repository,analisis.service}.ts`, `backend/src/analisis/providers/{analisis-provider.ts,simulado.provider.ts}`, `backend/src/analisis/validar-analisis.ts`
- Test: `backend/src/analisis/providers/simulado.provider.spec.ts`, `backend/src/analisis/validar-analisis.spec.ts`
- Modify: `backend/src/database/seed.ts` (usar `SimuladoProvider` para los análisis del seed)

**Interfaces:**
- Produces: `interface ResultadoAnalisis { categoria: Categoria; area: Area; prioridad: Prioridad; impacto: string; accion_recomendada: string }`; token `ANALISIS_PROVIDER`; `interface AnalisisProvider { readonly origen: 'simulado'|'openai'; readonly modelo: string|null; analizar(titulo: string, descripcion: string): Promise<ResultadoAnalisis> }`.
- Produces: `validarAnalisis(x: unknown): ResultadoAnalisis` (lanza `AnalisisInvalidoError`).
- Produces: `AnalisisService.generarYGuardar(solicitudId: string, titulo: string, descripcion: string): Promise<AnalisisIa>`; `AnalisisRepository.ultimoDe(solicitudId)`.

- [ ] **Step 1: Tests**
```ts
it('incidente tecnológico urgente', async () => {
  const r = await p.analizar('Error de facturación', 'El sistema de facturación está caído, urgente');
  expect(r).toMatchObject({ categoria: 'Incidente tecnológico', area: 'Tecnología', prioridad: 'Alta' });
});
it('finanzas media', async () => expect(await p.analizar('Reembolso', 'Solicito el pago de un reembolso de viaje')).toMatchObject({ area: 'Finanzas', prioridad: 'Media', categoria: 'Solicitud financiera' }));
it('sin coincidencias → Consulta general / Operaciones / Baja', async () => expect(await p.analizar('Hola', 'Una pregunta')).toMatchObject({ categoria: 'Consulta general', area: 'Operaciones', prioridad: 'Baja' }));
it('ignora tildes y mayúsculas', async () => expect((await p.analizar('NÓMINA', 'vacaciones')).area).toBe('Recursos Humanos'));
it('HTML en texto no rompe', async () => expect(validarAnalisis(await p.analizar('<script>alert(1)</script>', '<b>x</b>'))).toBeTruthy());
// validar-analisis.spec
it('rechaza clave faltante', () => expect(() => validarAnalisis({ categoria:'Consulta general', area:'Operaciones', prioridad:'Baja', impacto:'x' })).toThrow());
it('rechaza area fuera de catálogo', () => expect(() => validarAnalisis({ ...ok, area: 'Ventas' })).toThrow());
it('rechaza impacto > 120', () => expect(() => validarAnalisis({ ...ok, impacto: 'a'.repeat(121) })).toThrow());
```
- [ ] **Step 2:** `npx jest src/analisis` → FAIL.
- [ ] **Step 3:** Implementar reglas del spec §6.4 (normalizar con `normalize('NFD').replace(/\p{Diacritic}/gu,'')`). `AnalisisService` llama provider → `validarAnalisis` → guarda con `origen`/`modelo` del provider. Módulo registra `{ provide: ANALISIS_PROVIDER, useClass: SimuladoProvider }` (Parte 2 lo hace condicional a `AI_MODE`).
- [ ] **Step 4:** `npx jest src/analisis` → PASS; `npm run db:reset` OK.
- [ ] **Step 5:** Commit `feat(backend): análisis simulado determinista con validación`.

### Task 5: Módulo de solicitudes (CRUD, filtros, indicadores, re-analizar)

**Files:**
- Create: `backend/src/solicitudes/{solicitudes.module,solicitudes.repository,solicitudes.service,solicitudes.controller}.ts`, `dto/{crear-solicitud,actualizar-solicitud,filtros-solicitud}.dto.ts`
- Test: `backend/test/solicitudes.e2e-spec.ts`

**Interfaces:**
- Consumes: `AnalisisService.generarYGuardar`, `AnalisisRepository.ultimoDe`, `@UsuarioActual()`.
- Produces: `SolicitudesRepository.{listar(filtros), contarIndicadores(): {total, pendientes}, buscarPorId(id), crear(data), guardar(s), eliminar(id)}`; `SolicitudesService.obtenerOFallar(id): Promise<Solicitud>` (404 `Solicitud no encontrada`).
- Respuesta de detalle: `{ ...solicitud, creadoPor: {id,nombre,email}, analisis: AnalisisIa|null, notificaciones: Notificacion[] (desc) }`.
- DTO crear: `titulo` trim 3–120, `descripcion` trim 10–2000, `area` IsIn(AREAS), `prioridad` IsIn(PRIORIDADES). DTO actualizar: los mismos opcionales + `estado` IsIn(ESTADOS). Filtros: los tres opcionales con IsIn. `:id` con `ParseUUIDPipe`.

- [ ] **Step 1: e2e** (login en `beforeAll`): sin cookie `GET /api/solicitudes` → 401; `POST` válido → 201 con `codigo` `/^SOL-\d{3}$/`, `estado:'Pendiente'` y `analisis.origen:'simulado'`; `POST` con `titulo:'   '` → 400 y `detalles[0].campo==='titulo'`; `POST` con `area:'Ventas'` → 400; `GET ?estado=Cerrada` → 400; `GET ?area=Finanzas` → todas con `area==='Finanzas'`; `GET /indicadores` → `{total, pendientes}` numéricos y `pendientes<=total`; `PATCH` `estado:'En curso'` → 200 y `updatedAt` > `createdAt`; `GET /api/solicitudes/no-uuid` → 400; `DELETE` → 204 y luego `GET` → 404; `POST /:id/analisis` → 201.
- [ ] **Step 2:** `npm run test:e2e` → FAIL.
- [ ] **Step 3:** Implementar. `listar` ordena `createdAt DESC` y hace join de `creadoPor` (solo nombre). Crear: guarda solicitud y llama `generarYGuardar`; si el análisis falla la solicitud igual queda creada y `analisis: null` (log). Re-analizar usa título/descr. actuales.
- [ ] **Step 4:** `npm run test:e2e` → PASS.
- [ ] **Step 5:** Commit `feat(backend): CRUD de solicitudes con filtros, indicadores y análisis`.

### Task 6: Integración de notificaciones en backend

**Files:**
- Create: `backend/src/notificaciones/{notificaciones.module,notificaciones.repository,notificaciones.client,notificaciones.service,notificaciones.controller}.ts`
- Test: `backend/src/notificaciones/notificaciones.service.spec.ts`

**Interfaces:**
- Consumes: `SolicitudesService.obtenerOFallar`.
- Produces: `NotificacionesClient.enviar(p: {solicitud_id, titulo, prioridad}): Promise<{ id: string; estado: 'recibida' }>` — axios `timeout: 5000` a `${NOTIFICACIONES_URL}/notificaciones`, `validateStatus: () => true`; lanza `NotificacionError(tipo: 'invalida'|'caido'|'timeout'|'rechazada', mensaje)`.
- Produces: `POST /api/solicitudes/:id/notificaciones` → 201 `{ id_externo, estado: 'recibida', notificacion }`; errores: `rechazada`(400 del servicio)/`invalida` → 502, `caido` (ECONNREFUSED) → 503, `timeout` (ECONNABORTED/ETIMEDOUT) → 504; mensajes: 'El servicio de notificaciones no está disponible. Intenta de nuevo.', 'El servicio de notificaciones no respondió en 5 segundos.', 'Respuesta inválida del servicio de notificaciones.'.

- [ ] **Step 1: Tests** con cliente y repositorio falsos: éxito → guarda `{resultado:'enviada', idExterno:'NOT-001'}` y payload enviado `{solicitud_id: s.codigo, titulo: s.titulo, prioridad: s.prioridad}`; cliente lanza `caido` → guarda `fallida` y lanza `ServiceUnavailableException`; `timeout` → `GatewayTimeoutException`; client con respuesta 201 `{id:'', estado:'recibida'}` → `invalida` (test del client con axios mockeado) → `BadGatewayException` y registro `fallida`.
- [ ] **Step 2:** `npx jest src/notificaciones` → FAIL.
- [ ] **Step 3:** Implementar; el registro `fallida` se guarda **antes** de lanzar.
- [ ] **Step 4:** PASS; prueba real: con servicio arriba `curl` → 201; detenido → 503 en <1 s; documentar.
- [ ] **Step 5:** Commit `feat(backend): envío de notificaciones con timeout 5s y registro de intentos`.

### Task 7: Frontend base: auth, layout, cliente API

**Files:**
- Create: `frontend/` vía `npm create vite@latest frontend -- --template react-ts`; instalar `@mui/material @mui/icons-material @emotion/react @emotion/styled axios react-router-dom react-hook-form`
- Create: `frontend/vite.config.ts` (proxy `/api` → `http://localhost:3000`), `src/api/client.ts`, `src/api/{auth,solicitudes}.ts`, `src/types.ts`, `src/auth/{AuthContext.tsx,ProtectedRoute.tsx}`, `src/components/Layout.tsx`, `src/pages/LoginPage.tsx`, `src/App.tsx`, `src/theme.ts`

**Interfaces:**
- Produces: `api` (axios `baseURL:'/api'`, `withCredentials:true`, interceptor 401 → `window.location.assign('/login')` salvo en `/auth/me` y `/auth/login`); `mensajeError(e: unknown): string` (usa `message` del backend o 'No se pudo conectar con el servidor').
- Produces: `useAuth(): { usuario, cargando, login(email, pass), logout() }`.
- Produces tipos `Solicitud`, `Analisis`, `Notificacion`, `Filtros` y constantes `AREAS/ESTADOS/PRIORIDADES` (mismos strings).
- Produces API: `listarSolicitudes(f)`, `obtenerIndicadores()`, `obtenerSolicitud(id)`, `crearSolicitud(d)`, `actualizarSolicitud(id, d)`, `eliminarSolicitud(id)`, `reanalizar(id)`, `enviarNotificacion(id)`.

- [ ] **Step 1:** Implementar. Login: form con react-hook-form, Alert de error, botón con spinner. Layout: AppBar con nombre de usuario y "Cerrar sesión".
- [ ] **Step 2:** Verificar: `npm run build` sin errores; manual: `/solicitudes` sin sesión → `/login`; login demo → entra; logout → vuelve a login y `/api/auth/me` da 401.
- [ ] **Step 3:** Commit `feat(frontend): login, sesión y layout`.

### Task 8: Lista, filtros e indicadores

**Files:**
- Create: `frontend/src/pages/SolicitudesPage.tsx`, `src/components/{Indicadores,FiltrosBar,SolicitudesTabla,SolicitudCard,EstadoChip,PrioridadChip}.tsx`

- [ ] **Step 1:** Implementar: filtros en query string (`useSearchParams`); tabla en `md+`, tarjetas en móvil (`useMediaQuery(theme.breakpoints.down('md'))`); loading (`CircularProgress`), error (Alert + "Reintentar"), vacío ("No hay solicitudes" + botón "Nueva solicitud"; si hay filtros, "Limpiar filtros"). Indicadores recargan tras cada carga de lista.
- [ ] **Step 2:** Verificar `npm run build`; manual en 375px y 1280px: filtros combinados cambian la lista, indicadores 6/ n pendientes con seed.
- [ ] **Step 3:** Commit `feat(frontend): listado con filtros e indicadores responsive`.

### Task 9: Formulario, detalle, análisis, eliminación y notificaciones

**Files:**
- Create: `frontend/src/pages/{SolicitudFormPage,SolicitudDetallePage}.tsx`, `src/components/{AnalisisCard,NotificacionesPanel,ConfirmDialog}.tsx`

- [ ] **Step 1:** Formulario (crear/editar, misma página por `:id`): reglas espejo (trim, 3–120, 10–2000, obligatorios); errores `detalles` del backend → `setError(campo)`; estado solo en edición. Tras crear → navegar al detalle.
- [ ] **Step 2:** Detalle: datos + chips; `AnalisisCard` con Chip "Simulado" (o "IA real (modelo)") y texto "Sugerencia: no modifica la solicitud"; "Aplicar sugerencia" visible si área o prioridad difieren → PATCH y recarga; "Re-analizar". `NotificacionesPanel`: botón deshabilitado + spinner en vuelo, Alert success `Notificación NOT-xxx recibida`, Alert error con mensaje del backend + "Reintentar", lista de intentos. "Eliminar" → `ConfirmDialog` → DELETE → lista.
- [ ] **Step 3:** Verificar manual: crear con `<script>alert(1)</script>` en título → se ve literal; servicio detenido → error en ≤5 s, botón vuelve a habilitarse, solicitud intacta; reiniciar → Reintentar → éxito `NOT-xxx`.
- [ ] **Step 4:** Commit `feat(frontend): formulario, detalle, análisis y notificaciones`.

### Task 10: Documentación y verificación final

**Files:**
- Create: `README.md`, `docs/verificacion.md`, `docs/evidencias-ia.md`, `docs/arquitectura.md` (Mermaid), `docs/peticiones.http`

- [ ] **Step 1:** README: prerrequisitos (Node 24, Docker), pasos exactos (`cp .env.example .env`, `docker compose up -d postgres`, `npm ci` ×3, `npm run migration:run`, `npm run seed`, arrancar 3 procesos), URLs/puertos, usuario demo, `npm run db:reset`, iniciar/detener notificaciones, tabla API con ejemplos y errores, relaciones BD, plan de nube AWS (≤½ página: S3+CloudFront, ECS Fargate/App Runner, RDS Postgres con backups automáticos, Secrets Manager, ACM/HTTPS, CloudWatch + alarmas, runbook de soporte), nota de cierre (inicio 2026-12-13 11:31 -05:00, fin, tiempo, completado, limitaciones, código reutilizado: plantillas Nest CLI/Vite).
- [ ] **Step 2:** `peticiones.http` con petición inválida al servicio (400) documentada.
- [ ] **Step 3:** Ejecutar todas las suites: `cd backend && npm test && npm run test:e2e`, `cd notificaciones && npm test` → PASS; recorrer `docs/verificacion.md` completo desde clon limpio.
- [ ] **Step 4:** Commit `docs: README, arquitectura, verificación y evidencias de IA`.
