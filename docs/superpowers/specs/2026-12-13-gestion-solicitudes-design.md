# Diseño — Sistema inteligente de gestión de solicitudes

Inicio de la prueba: 2026-12-13 11:31 (UTC-05:00, Colombia).
Entrega: 2026-12-14 08:00 (UTC-05:00).

## 1. Intención

Prueba técnica Full Stack con IA: app web para registrar y gestionar solicitudes internas,
con análisis de IA (simulado por defecto) y llamada HTTP a un servicio de notificaciones
independiente. Se evalúa que los mínimos funcionen **en local**, reproducibles por un
evaluador sin cuentas ni claves, con criterio técnico y seguridad básica. Habrá revisión en
vivo donde el candidato explica y modifica el código: el stack es el que domina.

## 2. Objetivos, no-objetivos, anti-objetivos

**Objetivos (Parte 1, mínimos, límite 4 h):** CRUD de solicitudes con filtros e indicadores,
login/logout de usuario demo, análisis simulado guardado y visible, servicio de notificaciones
aparte con manejo de fallo (≤5 s) y reintento, seguridad mínima, README reproducible, video.

**Parte 2 (retos, ≤1 h, solo tras cerrar la Parte 1):** proveedor OpenAI (modelo `luna`),
servidor MCP de solicitudes pendientes, docker-compose completo.

**No-objetivos:** registro de usuarios, roles, recuperación de contraseña, despliegue
(Vercel/Railway es opcional y posterior a la entrega), paginación.

**Anti-objetivos (fallo aunque "funcione"):**
- Que la app dependa de Railway, OpenAI o cualquier recurso externo para el flujo mínimo.
- Que el análisis cambie área/prioridad del usuario sin confirmación.
- Que la UI muestre éxito o quede colgada si el servicio de notificaciones está caído.
- Secretos en el repo, en el navegador o en logs; trazas internas en respuestas de error.
- Un solo commit al final.

## 3. Restricciones

- Todo corre en local; PostgreSQL en Docker. `DATABASE_*` por variable de entorno (permite
  apuntar a Railway a voluntad, nunca por defecto).
- Esquema por **migraciones TypeORM** (`synchronize: false`), seed reproducible.
- Contrato de notificaciones fijado por el enunciado (ver §6.5), idéntico para todos.
- Commits por bloque de trabajo.

## 4. Enfoques considerados

| Enfoque | Ventaja | Coste | Decisión |
|---|---|---|---|
| **NestJS + TypeORM + React/MUI + Postgres Docker** | Stack que domina el candidato; DTOs/guards nativos | Algo más de boilerplate | **Elegido** (por el candidato) |
| Express + Prisma + React + SQLite | Menos setup | Stack que no defiende tan bien en vivo | Descartado |
| FastAPI + SQLAlchemy | Validación/OpenAPI gratis | Dos lenguajes | Descartado |
| Postgres en Railway | Ya existe | Incumple "BD local" y "sin base privada" | Descartado para la entrega |

## 5. Decisiones del candidato

- Backend **NestJS**, ORM **TypeORM**, **patrón repository**.
- Frontend **React** (Vite) + **MUI** + **axios** + **React Router** + **react-hook-form**; responsive.
- **PostgreSQL** local en Docker.
- IA real opcional: **API de OpenAI, modelo `luna`**; simulado por defecto.

## 6. Diseño

### 6.1 Estructura

```
/backend          NestJS (puerto 3000, prefijo /api)
/frontend         React + Vite (puerto 5173, proxy /api -> 3000)
/notificaciones   Express mínimo (127.0.0.1:4001)
/docs             diagrama, verificación, evidencias IA
docker-compose.yml   Parte 1: solo postgres (5432). Parte 2: todos los servicios.
.env.example      único en la raíz; backend y notificaciones lo leen desde ../.env
README.md
```

Con el proxy de Vite el navegador habla con un solo origen → cookie de sesión sin CORS.

### 6.2 Modelo de datos (Postgres)

**Todas las tablas** llevan `createdAt` y `updatedAt` (requisito del candidato): en las
entidades TypeORM `@CreateDateColumn() createdAt` y `@UpdateDateColumn() updatedAt`
(`timestamptz`, los gestiona TypeORM), en BD columnas `created_at` / `updated_at`.

- **usuarios**: `id` uuid PK, `email` único, `nombre`, `password_hash` (bcrypt),
  `createdAt`, `updatedAt`.
- **solicitudes**: `id` uuid PK, `codigo` único `SOL-001` (secuencia Postgres creada en la
  migración), `titulo` (3–120), `descripcion` (10–2000), `area`, `estado` (default
  `Pendiente`), `prioridad`, `creado_por_id` FK→usuarios, `createdAt`, `updatedAt`.
- **analisis_ia**: `id` uuid PK, `solicitud_id` FK→solicitudes (1:N, ON DELETE CASCADE; se
  muestra el más reciente), `categoria`, `area`, `prioridad`, `impacto`,
  `accion_recomendada`, `origen` (`simulado` | `openai`), `modelo` (nullable), `createdAt`,
  `updatedAt`.
- **notificaciones**: `id` uuid PK, `solicitud_id` FK (1:N, CASCADE), `resultado`
  (`enviada` | `fallida`), `id_externo` (p. ej. `NOT-001`, nullable), `detalle_error`
  (nullable, mensaje legible, sin trazas), `createdAt`, `updatedAt`.

Catálogos como enums TypeScript compartidos en el backend:
- Áreas: `Tecnología`, `Finanzas`, `Recursos Humanos`, `Operaciones`.
- Estados: `Pendiente`, `En curso`, `Resuelta`.
- Prioridades: `Baja`, `Media`, `Alta`.
- Categorías de análisis: `Incidente tecnológico`, `Solicitud financiera`,
  `Gestión de personal`, `Requerimiento operativo`, `Consulta general`.

Seed (`npm run seed`, idempotente: limpia y recarga): usuario demo (email/contraseña desde
`SEED_DEMO_EMAIL` / `SEED_DEMO_PASSWORD`, ejemplo en `.env.example`) y 6 solicitudes ficticias
que cubren las 4 áreas, los 3 estados y las 3 prioridades, cada una con su análisis.
`npm run db:reset` = revertir migraciones + migrar + seed.

### 6.3 Backend (NestJS)

Módulos: `auth`, `usuarios`, `solicitudes`, `analisis`, `notificaciones`, `database`.

**Repository:** una clase por entidad (`UsuariosRepository`, `SolicitudesRepository`,
`AnalisisRepository`, `NotificacionesRepository`) que envuelve `Repository<T>` de TypeORM.
Los servicios dependen de estas clases, no del ORM.

**Auth:** `POST /login` valida con bcrypt y emite JWT (`JWT_SECRET`, expira 8 h) en cookie
`httpOnly`, `SameSite=Lax`, `secure` solo en producción. Guard global JWT; `@Public()` para
login. 401 sin cookie válida.

**Validación:** `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`);
DTOs con `class-validator` (`IsIn` catálogos, longitudes, `trim`). Filtro global de
excepciones → `{ statusCode, error, message, detalles? }`; 500 genérico sin traza (se loguea
en servidor sin secretos). `helmet` activado.

**Endpoints** (prefijo `/api`):

| Método | Ruta | Éxito | Errores |
|---|---|---|---|
| POST | /auth/login | 200 `{usuario}` + cookie | 400, 401 |
| POST | /auth/logout | 204 (borra cookie) | — |
| GET | /auth/me | 200 `{usuario}` | 401 |
| GET | /solicitudes?estado=&prioridad=&area= | 200 `[...]` (orden `created_at` desc) | 400, 401 |
| GET | /solicitudes/indicadores | 200 `{total, pendientes}` (globales, sin filtros) | 401 |
| GET | /solicitudes/:id | 200 solicitud + último análisis + notificaciones | 400 (uuid), 401, 404 |
| POST | /solicitudes | 201 solicitud + análisis | 400, 401 |
| PATCH | /solicitudes/:id | 200 | 400, 401, 404 |
| DELETE | /solicitudes/:id | 204 | 401, 404 |
| POST | /solicitudes/:id/analisis | 201 nuevo análisis (re-analizar) | 401, 404 |
| POST | /solicitudes/:id/notificaciones | 201 `{id_externo, estado:"recibida"}` | 401, 404, 502 respuesta inválida/400 del servicio, 503 servicio caído, 504 timeout |

Un fallo de notificación **siempre** persiste un registro `fallida` antes de responder el error.

### 6.4 Análisis de IA

Interfaz `AnalisisProvider { analizar(titulo, descripcion): Promise<ResultadoAnalisis> }`.
Implementación activa por `AI_MODE` (`simulado` por defecto).

- **SimuladoProvider (Parte 1):** determinista. Normaliza texto (minúsculas, sin tildes),
  cuenta palabras clave por área (p. ej. Tecnología: error, sistema, servidor, caido,
  facturacion, correo, acceso, red; Finanzas: pago, factura, presupuesto, reembolso;
  RR. HH.: vacaciones, nomina, contrato, permiso; Operaciones: inventario, envio, proveedor,
  logistica). Área con más coincidencias (empate/ninguna → `Operaciones` y categoría
  `Consulta general`). Prioridad: `Alta` si aparece urgente/caido/bloqueado/no funciona/critico;
  `Media` si hay coincidencias de área; si no `Baja`. Categoría, impacto y acción salen de una
  tabla por área. La lista exacta de palabras es decisión del builder.
- **OpenAIProvider (Parte 2):** `OPENAI_API_KEY`, `OPENAI_MODEL=luna`. Prompt de sistema fijo;
  título/descripción van delimitados como datos, nunca como instrucciones; respuesta JSON.
  Timeout; si falla o no valida → cae al simulado y guarda `origen=simulado`.
- **Validación previa al guardado (ambos):** las 5 claves presentes, strings no vacíos,
  `categoria`/`area`/`prioridad` dentro de catálogo, `impacto` ≤120, `accion_recomendada` ≤250.
- Se genera al crear; "Re-analizar" bajo demanda. Nunca modifica la solicitud: el frontend
  ofrece **"Aplicar sugerencia"** (área y/o prioridad) que hace un PATCH explícito.

### 6.5 Servicio de notificaciones (`/notificaciones`)

**Contrato literal del enunciado (no modificar):**
- Petición: `POST /notificaciones`, `Content-Type: application/json`, cuerpo
  `{"solicitud_id":"SOL-001","titulo":"Error de facturación","prioridad":"Alta"}`. Los tres
  obligatorios; los dos primeros textos no vacíos; prioridad ∈ Baja/Media/Alta. "El
  identificador debe corresponder a la solicitud seleccionada" → se envía el `codigo`
  (`SOL-001`), que es el formato del ejemplo.
- Éxito: HTTP 201 `{"id":"NOT-001","estado":"recibida"}`, id por notificación, incremental en
  memoria. El backend valida la respuesta y la interfaz muestra el resultado.
- Inválida: HTTP 400 `{"error":"datos_invalidos"}`; documentar una petición inválida de prueba.
- Fallo obligatorio: servicio detenido → backend espera máx. 5 s, solicitud intacta, UI
  informa el fallo sin éxito ni bloqueo; tras reiniciar, reintento manual.
- URL por variable de entorno; sin autenticación; solo localhost.

Puerto, `/health` y `NOTIF_HOST` son decisiones nuestras (no del contrato).

Express, escucha `${NOTIF_HOST=127.0.0.1}:${NOTIF_PORT=4001}` (en contenedor, `NOTIF_HOST=0.0.0.0`). `POST /notificaciones`: exige JSON con
`solicitud_id` y `titulo` strings no vacíos y `prioridad` ∈ {Baja, Media, Alta}; si no → 400
`{"error":"datos_invalidos"}` (incluye JSON mal formado). Éxito → 201
`{"id":"NOT-001","estado":"recibida"}` con contador en memoria (`NOT-` + 3 dígitos). Log de
cada petición en consola. `GET /health` → 200.

Cliente en backend: axios con `timeout: 5000` hacia `NOTIFICACIONES_URL`, envía `codigo`
como `solicitud_id`. Valida respuesta (status 201, `id` string no vacío, `estado === "recibida"`);
cualquier otra cosa → 502.

### 6.6 Frontend (React + MUI)

Rutas: `/login`, `/solicitudes` (lista), `/solicitudes/nueva`, `/solicitudes/:id`,
`/solicitudes/:id/editar`. `ProtectedRoute` con `AuthContext` (`/auth/me` al cargar).
axios con `withCredentials`; interceptor 401 → `/login`.

- **Lista:** dos tarjetas indicador (Total, Pendientes); filtros (Select estado, prioridad,
  área + limpiar) sincronizados con query string; en desktop tabla, en móvil tarjetas
  (`useMediaQuery`). Estados: skeleton/spinner, Alert de error con reintentar, vacío con CTA.
- **Formulario** (crear/editar) con react-hook-form, validación espejo del backend; errores del
  servidor mostrados en campos. Título, descripción, área y prioridad **obligatorios** al
  crear (columnas NOT NULL); el análisis nunca rellena valores vacíos. Estado editable solo en
  edición (al crear siempre `Pendiente`). *(Decisión de Claude.)*
- **Detalle:** datos, chips de estado/prioridad, tarjeta "Análisis IA" con badge
  **"Simulado"** / "IA real (luna)", botones Aplicar sugerencia y Re-analizar; sección
  Notificaciones: botón "Enviar notificación" (deshabilitado + spinner mientras envía),
  Alert éxito con `NOT-xxx` o Alert error con "Reintentar", historial de intentos.
  Editar y Eliminar (Dialog de confirmación).
- Todo texto de usuario/IA se renderiza como texto (sin `dangerouslySetInnerHTML`).
- Logout en el AppBar.

### 6.7 Seguridad

`.env` ignorado; `.env.example` sin secretos reales. bcrypt (10 rondas). Claves solo en
backend. TypeORM con parámetros (sin SQL concatenado). Errores sin trazas. Solo datos ficticios.

### 6.8 Verificación

Jest:
- Unit: `SimuladoProvider` (reglas), validador de análisis, servicio de notificaciones del
  backend con axios simulado (201 válido, respuesta inválida, timeout/ECONNREFUSED → registro
  `fallida`).
- Servicio de notificaciones: supertest (201 con id incremental, 400 por cada campo).
- e2e mínima: `/api/solicitudes` sin cookie → 401.

Checklist manual en `docs/verificacion.md`: acceso protegido, crear y persistir tras reinicio,
editar/eliminar, filtros, análisis, 201, 400 (curl inválido documentado), servicio detenido
(fallo ≤5 s, solicitud intacta), reinicio y reintento exitoso.

### 6.9 Entregables

README (prerrequisitos y versiones, comandos exactos, URLs/puertos, usuario demo, reset de
datos, iniciar/detener notificaciones, tabla API, diagrama Mermaid, relaciones de BD, plan de
nube AWS ≤½ página, evidencias de IA 2–4 prompts, nota de cierre con horas). Video ≤5 min
grabado por el candidato.

## 7. Plan de tiempos (Parte 1)

| Bloque | min |
|---|---|
| 0. Preparación | 15 |
| 1. Backend + BD + auth | 25 |
| 2. Frontend | 30 |
| 3. Análisis simulado | 8 |
| 4. Notificaciones | 17 |
| 5. Seguridad + tests | 15 |
| 6. Documentación | 20 |
| Prueba completa + video | 25 |
| Colchón | ~20 |

## 7b. Parte 2 — fuera de este plan

La Parte 2 (OpenAI/`luna`, MCP, docker-compose completo) **no entra en este plan**. Se diseña
en una ronda corta propia cuando la Parte 1 esté terminada, verificada y commiteada. Lo único
que la Parte 1 deja preparado: la interfaz `AnalisisProvider` con `AI_MODE`, y `NOTIF_HOST`
configurable.

## 8. Queda al builder

Lista exacta de palabras clave y textos de impacto/acción; diseño visual con MUI (tema,
espaciados); nombres internos de archivos; contenido de las 6 solicitudes ficticias.
