# Alimentos Sevilla — Sistema inteligente de gestión de solicitudes

> El logo y el nombre de Alimentos Sevilla son propiedad de la empresa y se usan solo como
> ambientación de esta prueba técnica (`frontend/public/marca/`). La paleta de la interfaz se
> tomó del logo (azul `#174577` con blanco).

Aplicación web para registrar y gestionar solicitudes internas con **análisis de IA simulado**
(reglas locales deterministas) y envío HTTP a un **servicio de notificaciones independiente**.
Todo corre en local; no requiere cuentas, claves ni servicios externos.

| Componente | Tecnología | Puerto |
|---|---|---|
| Frontend | React 19 + Vite + MUI + React Router + react-hook-form + axios | 5173 |
| Backend (API) | NestJS 11 + TypeORM (patrón repository) + JWT en cookie httpOnly | 3000 (`/api`) |
| Base de datos | PostgreSQL 16 en Docker | 5432 |
| Notificaciones (sistema externo simulado) | Node + Express 5, proceso independiente | 4001 |

## 1. Prerrequisitos

- Node.js **24.x** y npm **11.x** (probado con Node 24.14.0 / npm 11.9.0)
- Docker **29+** con Docker Compose **v2+** (para PostgreSQL)
- Puertos libres: 5173, 3000, 4001, 5432

## 2. Puesta en marcha (desde cero)

Desde la raíz del repositorio:

```bash
# 1) Variables de entorno (valores locales de ejemplo, sin secretos reales)
cp .env.example .env

# 2) Base de datos
docker compose up -d postgres

# 3) Dependencias (versiones fijadas por los package-lock.json)
cd backend && npm ci && cd ..
cd notificaciones && npm ci && cd ..
cd frontend && npm ci && cd ..

# 4) Esquema + datos ficticios
cd backend
npm run migration:run
npm run seed
cd ..
```

Iniciar la aplicación (**tres terminales**, desde la raíz):

```bash
# Terminal 1 — servicio de notificaciones (127.0.0.1:4001)
cd notificaciones && npm start

# Terminal 2 — API (http://localhost:3000/api)
cd backend && npm run start:dev

# Terminal 3 — frontend (http://localhost:5173)
cd frontend && npm run dev
```

Abrir **http://localhost:5173** e iniciar sesión con un usuario de demostración:

| Rol | Email | Contraseña | Puede |
|---|---|---|---|
| **Administrador** | `demo@sevilla.local` | `Demo1234!` | todo, incluido **eliminar** solicitudes y **gestionar usuarios** (pestaña *Usuarios*: crear y **cambiar contraseñas**) |
| **Usuario** | `operador@sevilla.local` | `Operador123` | ver, crear, editar, re-analizar y notificar; **no** elimina ni gestiona usuarios |

Vienen de `SEED_DEMO_*` (admin) y `SEED_USUARIO_*` (usuario) del `.env`; para usar otro
usuario ficticio, cámbialos y ejecuta `npm run seed` en `backend/`. La contraseña se guarda con
bcrypt; nunca en texto plano.

### Opción B: todo con Docker (un solo comando)

Requiere solo Docker. Usa el **mismo `.env`** (copia de `.env.example`); `docker-compose.yml`
únicamente sobrescribe lo que cambia por estar dentro de la red de Docker (`DB_HOST=postgres`,
`NOTIFICACIONES_URL=http://notificaciones:4001`, `API_HOST`/`NOTIF_HOST=0.0.0.0`, `TRUST_PROXY=1`).

```bash
cp .env.example .env
docker compose up -d --build        # postgres + backend + notificaciones + frontend
```

- App: **http://localhost:8080** (cambiar con `FRONTEND_PORT`). Swagger: http://localhost:8080/api/docs.
- nginx sirve el frontend y reenvía `/api` al backend (mismo origen: la cookie de sesión funciona igual).
- Al arrancar, el backend **crea la base de datos si no existe** (`crear-bd.js`), aplica las
  migraciones y **carga los datos demo solo si la base está vacía** (`seed.js --si-vacio`):
  reiniciar los contenedores no borra datos, y una base eliminada (volumen borrado, tablas
  borradas o `DROP DATABASE`) se reconstruye desde cero.
- Detener / reiniciar el servicio simulado (prueba del fallo): `docker compose stop notificaciones` y
  `docker compose start notificaciones`. Sin el contenedor, la API responde 503 o 504 en ≤ 5 s.
- Logs: `docker compose logs -f backend`. Apagar: `docker compose down` (con `-v` también borra los datos).
- Reiniciar los datos: `docker compose exec backend node dist/database/seed.js`.
- Sin `NODE_ENV=production` a propósito: en producción la cookie es `Secure` (requiere HTTPS) y
  Swagger se desactiva.

### Reiniciar los datos

```bash
cd backend && npm run db:reset   # crea la BD si no existe, borra el esquema, migra y recarga el seed
```

Los datos persisten entre reinicios gracias al volumen Docker `pgdata`. Para borrarlo por
completo: `docker compose down -v`.

### Iniciar y detener el servicio de notificaciones

- Iniciar: `cd notificaciones && npm start` (escucha solo en `127.0.0.1:4001`).
- Detener: `Ctrl + C` en su terminal.
- El backend lo localiza con `NOTIFICACIONES_URL` (por defecto `http://127.0.0.1:4001`).
- Los ids `NOT-001`, `NOT-002`… se llevan en memoria: se reinician al reiniciar el servicio.

## 3. Variables de entorno (`.env`)

| Variable | Uso | Ejemplo local |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexión PostgreSQL (Docker y backend) | `localhost`, `5432`, `sevilla`, `sevilla_local`, `sevilla_food` |
| `PORT` | Puerto de la API | `3000` |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Firma y duración de la sesión | valor largo aleatorio, `8h` |
| `NOTIFICACIONES_URL` | URL del servicio de notificaciones | `http://127.0.0.1:4001` |
| `AI_MODE` | Proveedor de análisis: `simulado` (por defecto) u `openai` | `simulado` |
| `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_TIMEOUT_MS` | Solo para el modelo real opcional ([§4.1](#41-modelo-real-de-ia-opcional)) | vacío, `gpt-5.6-luna`, `15000` |
| `NOTIF_HOST`, `NOTIF_PORT` | Dónde escucha el servicio de notificaciones | `127.0.0.1`, `4001` |
| `SEED_DEMO_EMAIL`, `SEED_DEMO_PASSWORD` | Usuario ficticio **admin** creado por el seed | `demo@sevilla.local`, `Demo1234!` |
| `SEED_USUARIO_EMAIL`, `SEED_USUARIO_PASSWORD` | Usuario ficticio de rol **usuario** creado por el seed | `operador@sevilla.local`, `Operador123` |
| `LOGIN_MAX_INTENTOS`, `LOGIN_VENTANA_SEG` | Límite de intentos de login por IP | `5`, `60` |
| `MCP_EMAIL`, `MCP_PASSWORD` | Usuario de la app con el que se autentica el servidor MCP | `demo@sevilla.local`, `Demo1234!` |

`.env` está en `.gitignore`; solo se versiona `.env.example`.

## 4. Arquitectura

```mermaid
flowchart LR
  U[Navegador] -->|HTTP :5173| FE[Frontend React/Vite]
  FE -->|/api proxy, cookie httpOnly| BE[Backend NestJS :3000]
  BE -->|TypeORM, consultas parametrizadas| DB[(PostgreSQL :5432)]
  BE --> AI[Análisis IA<br/>SimuladoProvider<br/>reglas locales]
  BE -->|POST /notificaciones<br/>timeout 5 s| NS[Servicio de notificaciones<br/>Express :4001<br/>proceso independiente]
```

- **Backend** por módulos: `auth`, `usuarios`, `solicitudes`, `analisis`, `notificaciones`.
  Cada entidad tiene su repositorio (`*Repository`) que envuelve el `Repository<T>` de TypeORM;
  los servicios dependen de esos repositorios, no del ORM.
- **Análisis IA**: interfaz `AnalisisProvider` (`analisis/providers`). Implementación activa:
  `SimuladoProvider` (palabras clave → categoría, área, prioridad, impacto y acción). La salida
  se valida con `validarAnalisis` antes de guardarse. Es una **sugerencia**: nunca cambia la
  solicitud; el usuario puede pulsar *Aplicar sugerencia*.
- **Notificaciones**: `NotificacionesClient` llama por HTTP al otro proceso con un límite de
  5 s, valida la respuesta (201 + `id` no vacío + `estado: "recibida"`) y cada intento se
  registra (`enviada` / `fallida`) antes de responder.

### Modelo de datos

```
usuarios 1 ──< N solicitudes 1 ──< N analisis_ia
                              1 ──< N notificaciones
usuarios 1 ──< N historial_solicitudes (solicitud_id + codigo copiados, sin FK)
```

| Tabla | Campos principales | Relación |
|---|---|---|
| `usuarios` | id (uuid), email (único), nombre, password_hash, **rol** (`admin`/`usuario`), created_at, updated_at | crea solicitudes |
| `solicitudes` | id, codigo (`SOL-001`, secuencia), titulo, descripcion, area, estado, prioridad, creado_por_id, created_at, updated_at | FK a usuarios (RESTRICT) |
| `analisis_ia` | id, solicitud_id, categoria, area, prioridad, impacto, accion_recomendada, origen (`simulado`/`openai`), modelo, created_at, updated_at | FK a solicitudes (CASCADE); se muestra el más reciente |
| `notificaciones` | id, solicitud_id, resultado (`enviada`/`fallida`), id_externo (`NOT-001`), detalle_error, created_at, updated_at | FK a solicitudes (CASCADE) |
| `historial_solicitudes` | id, solicitud_id, codigo, accion (`creada`, `actualizada`, `eliminada`, `analisis_regenerado`, `notificacion_enviada`, `notificacion_fallida`), usuario_id, cambios (jsonb: antes/después por campo), detalle, created_at, updated_at | FK a usuarios (quién lo hizo). **Sin FK a solicitudes**: la traza se conserva aunque la solicitud se elimine |

Catálogos (enums de Postgres): áreas *Tecnología, Finanzas, Recursos Humanos, Operaciones*;
estados *Pendiente, En curso, Resuelta*; prioridades *Baja, Media, Alta*.
Migración: `backend/src/database/migrations/`. Seed: `backend/src/database/seed.ts`
(1 usuario demo + 6 solicitudes que cubren todas las áreas, estados y prioridades).

### 4.1 Modelo real de IA (opcional)

El flujo obligatorio **no lo necesita**: con `AI_MODE=simulado` (valor por defecto) el análisis
se hace con reglas locales, sin claves ni internet. Para probar el modelo real:

```bash
# En el .env de la raíz (nunca en .env.example ni en el repositorio)
AI_MODE=openai
OPENAI_API_KEY=<tu clave de OpenAI>
OPENAI_MODEL=gpt-5.6-luna
# Reiniciar la API para que tome la configuración
```

- `OpenAIProvider` (`backend/src/analisis/providers/openai.provider.ts`) llama a la API
  Responses de OpenAI con **salida JSON estricta por esquema**: categoría, área y prioridad
  solo pueden ser valores del catálogo.
- **El texto de la solicitud se trata como datos**: va entre `<solicitud>…</solicitud>` en JSON
  (con `<` y `>` escapados para que no pueda cerrar el delimitador), y las instrucciones fijas
  indican no seguir órdenes que aparezcan dentro.
- La respuesta pasa por el mismo `validarAnalisis`. Si OpenAI falla, supera el tiempo
  (`OPENAI_TIMEOUT_MS`) o devuelve algo inválido, **se usa el análisis simulado** y se guarda
  `origen=simulado`.
- **Identificación en pantalla:** cada análisis lleva su etiqueta en el detalle de la solicitud:
  🟢 **"IA real (gpt-5.6-luna)"** o 🟠 **"Simulado (reglas locales)"**. El modo activo también se
  consulta en `GET /api/analisis/modo`.
- **Longitud de los textos:** `impacto` hasta **50** caracteres y `accion_recomendada` hasta
  **400** (frases completas, que no queden cortadas). Se le pide al modelo y, si se pasa, se
  recorta en la última palabra completa con "…" (no se descarta el análisis real).
- La clave solo vive en el backend: nunca llega al navegador ni a los logs (los errores de
  OpenAI se registran sin la configuración de la petición).
- Las pruebas automatizadas fuerzan `AI_MODE=simulado`: no consumen la clave.

## 5. API

**Documentación interactiva (Swagger / OpenAPI):** con la API arriba, abrir
**http://localhost:3000/api/docs** (especificación JSON en `/api/docs-json`). Desde ahí se puede
ejecutar `POST /api/auth/login` con el usuario demo y probar el resto de endpoints con esa sesión.
Se desactiva con `NODE_ENV=production`.

Base: `http://localhost:3000/api` (o `http://localhost:5173/api` vía proxy). Todas las rutas
salvo `login`/`logout` exigen la cookie de sesión `access_token` (JWT, httpOnly, SameSite=Lax,
8 h). Errores con formato `{ "statusCode", "error", "message", "detalles"? }`, sin trazas.

| Método | Ruta | Éxito | Errores principales |
|---|---|---|---|
| POST | `/auth/login` | 200 `{usuario}` + cookie | 400 datos inválidos, 401 `Credenciales inválidas`, 429 demasiados intentos |
| POST | `/auth/logout` | 204 (borra cookie) | — |
| GET | `/auth/me` | 200 `{usuario}` | 401 |
| GET | `/solicitudes?estado=&prioridad=&area=&pagina=1&porPagina=10` | 200 `{items, total, pagina, porPagina}` (más recientes primero) | 400 filtro fuera de catálogo o paginación inválida, 401 |
| GET | `/solicitudes/indicadores` | 200 `{total, pendientes}` | 401 |
| GET | `/solicitudes/:id` | 200 solicitud + `analisis` + `notificaciones` | 400 id no uuid, 401, 404 |
| POST | `/solicitudes` | 201 solicitud + análisis | 400 validación, 401 |
| PATCH | `/solicitudes/:id` | 200 | 400, 401, 404 |
| DELETE | `/solicitudes/:id` | 204 (**solo admin**) | 400, 401, **403**, 404 |
| POST | `/solicitudes/:id/analisis` | 201 nuevo análisis | 401, 404 |
| GET | `/solicitudes/:id/historial` | 200 traza de auditoría (más reciente primero): `accion`, `usuario`, `cambios` `{campo: {antes, despues}}`, `detalle`, `createdAt`. Funciona aunque la solicitud se haya eliminado | 400 id no uuid, 401, 404 sin solicitud ni historial |
| GET | `/notificaciones?resultado=&pagina=1&porPagina=10` | 200 `{items, total, pagina, porPagina}`: intentos guardados (más recientes primero) con código y título de su solicitud | 400 resultado fuera de `enviada`/`fallida` o paginación inválida, 401 |
| GET | `/notificaciones/indicadores` | 200 `{total, enviadas, fallidas}` | 401 |
| GET | `/usuarios` | 200 lista de usuarios sin contraseñas (**solo admin**) | 401, 403 |
| POST | `/usuarios` | 201 `{id, email, nombre, rol, createdAt}` (**solo admin**; contraseña con bcrypt) | 400, 401, 403, 409 email repetido |
| PATCH | `/usuarios/:id/password` | 204 (**solo admin**): asigna una contraseña nueva si el usuario la perdió | 400, 401, 403, 404 |
| GET | `/analisis/modo` | 200 `{modo: "openai" \| "simulado", modelo}` (modo de IA activo; nunca la clave) | 401 |
| POST | `/solicitudes/:id/notificaciones` | 201 `{id_externo, estado, notificacion}` | 404, 502 respuesta inválida/rechazada, 503 servicio caído, 504 sin respuesta en 5 s |

Validación (servidor): `titulo` 3–120 y `descripcion` 10–2000 caracteres (se recortan
espacios), `area`/`prioridad`/`estado` dentro del catálogo, campos no permitidos → 400.
Paginación en servidor: `pagina` ≥ 1 (por defecto 1) y `porPagina` 1–100 (por defecto 10); el
`total` respeta los filtros y una página fuera de rango devuelve `items: []`.

Ejemplos:

```http
POST /api/solicitudes
Content-Type: application/json

{ "titulo": "Error de facturación", "descripcion": "El sistema de facturación está caído, urgente", "area": "Tecnología", "prioridad": "Media" }
```

```json
201
{ "id": "…uuid…", "codigo": "SOL-007", "estado": "Pendiente", "prioridad": "Media", "…": "…",
  "analisis": { "categoria": "Incidente tecnológico", "area": "Tecnología", "prioridad": "Alta",
                "impacto": "Operación comercial",
                "accionRecomendada": "Revisar el servicio afectado",
                "origen": "simulado" } }
```

```json
400
{ "statusCode": 400, "error": "BAD_REQUEST", "message": "Datos inválidos",
  "detalles": [{ "campo": "titulo", "mensajes": ["El título debe tener entre 3 y 120 caracteres"] }] }
```

```json
503
{ "statusCode": 503, "error": "SERVICE_UNAVAILABLE",
  "message": "El servicio de notificaciones no está disponible. Intenta de nuevo." }
```

### 5.1 Servidor MCP

Servidor de Model Context Protocol (stdio) con una sola herramienta de solo lectura,
`consultar_solicitudes_pendientes`, sobre la misma base de datos y con control de acceso (credenciales
de un usuario de la app + conexión de solo lectura). Inicio, configuración de Claude Code / Claude
Desktop, pruebas y evidencia de invocación: [`docs/mcp.md`](docs/mcp.md).

```bash
cd mcp && npm ci && npm test && npm run invocar
```

### Servicio de notificaciones (contrato)

| Método | Ruta | Respuesta |
|---|---|---|
| POST | `/notificaciones` (`application/json`) `{"solicitud_id":"SOL-001","titulo":"Error de facturación","prioridad":"Alta"}` | 201 `{"id":"NOT-001","estado":"recibida"}` |
| POST | `/notificaciones` con datos inválidos o JSON malformado | 400 `{"error":"datos_invalidos"}` |
| GET | `/health` | 200 |

El backend envía el **código** de la solicitud (`SOL-xxx`) como `solicitud_id`.
Peticiones de prueba (incluida una inválida) en [`docs/peticiones.http`](docs/peticiones.http).

## 6. Verificación

Pruebas automatizadas (PostgreSQL arriba y seed cargado):

```bash
cd backend && npm test          # unitarias: análisis simulado, validador, cliente y servicio de notificaciones
cd backend && npm run test:e2e  # e2e contra la BD local: auth, acceso protegido, CRUD, filtros, validación
cd notificaciones && npm test   # contrato 201/400 del servicio simulado
```

Recorrido de interfaz en navegador real (Playwright), 34 comprobaciones incluida la vista
móvil y el fallo/reintento de notificaciones: ver [`docs/verificacion.md`](docs/verificacion.md)
y `e2e-ui/`.

Checklist manual con pasos y resultados: [`docs/verificacion.md`](docs/verificacion.md).

## 7. Seguridad

- Secretos solo en `.env` (ignorado); `.env.example` con valores locales ficticios.
- **Roles**: `admin` y `usuario`. El rol viaja en el JWT y el guard global lo exige en las rutas
  marcadas con `@Roles('admin')` (eliminar solicitudes, gestionar usuarios) → 403 si no. El
  frontend oculta esas opciones, pero la protección real está en el servidor.
- Contraseñas con bcrypt (10 rondas). Sesión en JWT dentro de cookie `httpOnly` (no accesible
  desde JavaScript). Guard global: toda ruta exige sesión salvo `login`/`logout`.
- Límite de intentos de login por IP (`@nestjs/throttler`): 5 por minuto por defecto; el
  sexto responde 429 "Demasiados intentos…".
- `ValidationPipe` con `whitelist` + `forbidNonWhitelisted`; TypeORM con parámetros
  (sin SQL concatenado); `helmet` activado.
- Filtro global de excepciones: nunca devuelve trazas; los errores no controlados se registran
  en el servidor sin cuerpos de petición ni secretos.
- React escapa todo el texto; no se usa `dangerouslySetInnerHTML` (un título
  `<script>…</script>` se muestra literal).
- El texto de las solicitudes se trata como datos: el análisis simulado solo busca palabras
  clave y su salida se valida contra catálogos antes de guardarse.
- Solo datos ficticios.

## 8. Plan de despliegue en nube (AWS)

- **Frontend**: build estático en **S3** servido por **CloudFront** (HTTPS con certificado de
  **ACM**, dominio en Route 53). CloudFront enruta `/api/*` al backend: mismo origen, cookie
  `Secure` + `SameSite=Lax` sin CORS.
- **Backend y servicio de notificaciones**: contenedores en **ECS Fargate** detrás de un
  **Application Load Balancer** (HTTPS). El servicio de notificaciones solo en subred privada,
  accesible desde el backend (Service Connect / security group). Auto-scaling por CPU.
- **Base de datos**: **RDS PostgreSQL** Multi-AZ en subred privada, cifrado en reposo,
  backups automáticos con retención de 7–14 días y point-in-time recovery; migraciones como
  tarea ECS previa a cada despliegue.
- **Secretos**: **AWS Secrets Manager** (JWT_SECRET, credenciales RDS con rotación)
  inyectados como variables en la task definition; nada en el repositorio ni en imágenes.
- **CI/CD**: GitHub Actions → pruebas → imagen a **ECR** → despliegue rolling en ECS.
- **Registros y monitoreo**: logs a **CloudWatch Logs** (JSON, sin datos sensibles), métricas y
  **alarmas** (5xx, latencia, errores 503/504 hacia notificaciones, CPU/conexiones de RDS)
  notificadas por SNS; health checks del ALB.
- **Soporte**: runbook por alarma (p. ej. 503 de notificaciones → revisar tarea ECS del
  servicio, reiniciar; los intentos fallidos quedan registrados y se reintentan desde la UI),
  rollback a la versión anterior de la task definition y restauración de RDS por PITR.

## 9. Uso de IA

Ver [`docs/evidencias-ia.md`](docs/evidencias-ia.md) y [`CLAUDE.md`](CLAUDE.md) (guía del repo para asistentes de IA): herramientas, prompts relevantes, qué se
aprovechó, qué se corrigió y cómo se verificó.

## 10. Nota de cierre

- **Inicio** (spec): 2026-12-13 11:31 (UTC-05:00, Colombia)
- **Mínimos completos y verificados**: 12:08 (≈ 37 min)
- **Fin** (desarrollo, documentación y video): 15:55 (≈ 4 h 24 min en total; límite del enunciado: 4 h + 1 h de retos)
- **Video demostrativo** (≤ 5 min, grabado a las 15:43): [https://drive.google.com/file/d/1i5bLMfMlAjrg0fqK4zcv0nyT5g1bO72o/view?usp=sharing](https://drive.google.com/file/d/1i5bLMfMlAjrg0fqK4zcv0nyT5g1bO72o/view?usp=sharing)
- **Versión entregada:** último commit de la rama `main` (el hash se indica en el mensaje de entrega).
- Detalle por commit: [`docs/bitacora-sesion.md`](docs/bitacora-sesion.md).
- Lista de comprobación de los entregables obligatorios: [`docs/entregable-obligatorio.md`](docs/entregable-obligatorio.md).

**Funcionalidades completas (mínimos)**: login/logout con sesión protegida en servidor; CRUD
de solicitudes con confirmación al eliminar; filtros por estado, prioridad y área; indicadores
total/pendientes; estados de carga, error y lista vacía; interfaz responsive (tabla en
escritorio, tarjetas en móvil); análisis IA simulado validado, guardado, visible en el detalle
con etiqueta "Simulado", re-analizar y aplicar sugerencia con confirmación explícita; servicio
de notificaciones independiente con 201/400, timeout de 5 s, registro de intentos y reintento
manual; migraciones, seed reproducible y reinicio de datos; pruebas unitarias, e2e de API y
recorrido de interfaz en navegador real.

**Extras implementados**: **roles** (administrador / usuario) con gestión de usuarios por el
administrador; paginación en servidor (5/10/25 por página, en la URL junto a los
filtros); historial de cambios (auditoría: quién creó, editó, eliminó, re-analizó o notificó,
con valores antes/después, botón *Historial* en el listado y el detalle); menú con dos
secciones y consulta de solo lectura de notificaciones (indicadores, filtro, paginación);
límite de intentos de login (429); documentación Swagger/OpenAPI en `/api/docs`; modelo real
de IA opcional con OpenAI (`gpt-5.6-luna`) y respaldo simulado ([§4.1](#41-modelo-real-de-ia-opcional));
docker-compose completo con un solo comando ([Opción B](#opción-b-todo-con-docker-un-solo-comando));
servidor MCP con la herramienta `consultar_solicitudes_pendientes` ([§5.1](#51-servidor-mcp)); contador de caracteres en el formulario; identidad visual
de Alimentos Sevilla.

**Limitaciones conocidas**: el contador `NOT-xxx` es en memoria (se reinicia con el servicio);
las pruebas e2e usan la base local de desarrollo (crean y borran sus propios datos y se
ejecutan en serie); un solo rol; `migration:generate` muestra diferencias cosméticas de
nombres de constraints porque las migraciones se escribieron a mano.

**Pendientes / retos opcionales**: ninguno (los tres retos están implementados).

**Código reutilizado**: plantillas oficiales de `@nestjs/cli@11` (`nest new`) y `create-vite`
(`react-ts`); sin otro código previo.

**Decisiones para respetar el tiempo**: análisis por reglas en lugar de modelo; un solo `.env`
en la raíz; proxy de Vite para evitar configurar CORS; Postgres en Docker; pruebas
automatizadas centradas en validación, acceso y fallos de integración.
