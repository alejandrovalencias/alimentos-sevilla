# Bitácora de la sesión de desarrollo

Fecha: **2026-12-13** · Zona horaria: **UTC-05:00 (Colombia)**
Herramienta: Claude Code (modelo Claude Opus) con el plugin *superpowers*.
Las horas salen del historial de git (`git log --date=format:'%H:%M'`).

## Resumen de tiempos

| Tramo | Desde | Hasta | Duración |
|---|---|---|---|
| Análisis del enunciado y conversación de diseño (antes del spec) | — | 11:31 | — |
| **Diseño (spec) y plan** | 11:31 | 11:36 | 5 min |
| **Mínimos (Parte 1)**: backend, servicio de notificaciones, frontend, documentación, revisión independiente y corrección | 11:36 | 12:01 | 25 min |
| Recorrido de interfaz en navegador real (Playwright) | 12:01 | 12:08 | 7 min |
| **Mejoras y extras** pedidos durante la revisión | 12:08 | 13:11 | 63 min |
| CLAUDE.md, bitácora y subida al repositorio | 13:11 | 13:15 | 4 min |
| Documentación Swagger y segunda subida | 13:15 | 13:17 | 2 min |
| Lista de entregables y modelo real de IA (OpenAI) | 13:17 | 13:42 | 25 min |
| Límite de 50 caracteres e indicador del modo de IA | 13:42 | 13:51 | 9 min |
| Ajustes: acción hasta 400 caracteres, indicador solo en el análisis | 13:51 | 13:56 | 5 min |
| Fecha y hora en listados; docker-compose completo (reto) | 13:56 | 14:08 | 12 min |
| Docker (BD inexistente) y servidor MCP (reto) | 14:08 | 14:27 | 19 min |
| Evidencia MCP, verificación desde clon limpio y documentación final | 14:27 | 15:00 | 33 min |
| Roles y gestión de usuarios (extra) | 15:00 | 15:11 | 11 min |
| Cambio de contraseña por el admin | 15:11 | 15:21 | 10 min |
| Revisión de contenedores, video y cierre | 15:21 | 15:55 | 34 min |
| **Total desde el spec** | **11:31** | **15:55** | **≈ 4 h 24 min** |

Los mínimos quedaron completos y verificados a las 12:08 (≈ 37 min desde el spec), muy por debajo
del límite de 4 h. Las mejoras posteriores (≈ 1 h) caben en la hora adicional para retos.
Video demostrativo grabado a las 15:43: https://drive.google.com/file/d/1i5bLMfMlAjrg0fqK4zcv0nyT5g1bO72o/view?usp=sharing

## Línea de tiempo

### Diseño y plan (11:31 – 11:36)
| Hora | Commit | Trabajo |
|---|---|---|
| 11:33 | `fc94103` | Documento de diseño (`docs/superpowers/specs/…-design.md`), revisado por un agente "constructor" que buscó ambigüedades (se copió el contrato literal de notificaciones y se fijaron área/prioridad obligatorias) |
| 11:34 | `38f0bf2` | `createdAt`/`updatedAt` en todas las tablas (pedido del candidato) |
| 11:36 | `1186e6a` | Plan de implementación en 10 tareas con TDD |

### Mínimos (11:36 – 12:08)
| Hora | Commit | Trabajo |
|---|---|---|
| 11:44 | `ec5fbf2` | NestJS 11, entidades, migración inicial escrita a mano (enums, secuencia `SOL-001`), seed reproducible |
| 11:45 | `39d1fe8` | Servicio de notificaciones independiente: contrato 201/400 |
| 11:46 | `496f5c2` | Login/logout con JWT en cookie httpOnly, guard global, filtro de errores, helmet |
| 11:47 | `a98fdee` | Análisis simulado determinista + validador |
| 11:48 | `dd04fd9` | CRUD de solicitudes, filtros, indicadores, re-análisis |
| 11:50 | `88f012a` | Envío de notificaciones: timeout 5 s, 502/503/504, registro de intentos |
| 11:53 | `55b4b3b` | Frontend: login, sesión, layout |
| 11:53 | `fe7ee97` | Listado responsive con filtros e indicadores |
| 11:55 | `32cdccb` | Formulario, detalle, análisis, eliminación con confirmación, notificaciones |
| 11:57 | `e8e855d`, `f3cf9c0` | README, arquitectura, plan AWS, verificación, evidencias de IA |
| 12:01 | `c9855c6` | Corrección de la revisión independiente: `PATCH` con `null` daba 500 → 400 |
| 12:08 | `a09ab2c` | Recorrido de interfaz en Chromium (34/34 comprobaciones) |

### Mejoras y extras (12:08 – 13:11)
| Hora | Commit | Trabajo |
|---|---|---|
| 12:27 | `e829a3c` | Contador de caracteres y límites visibles en el formulario |
| 12:31 | `bd1a334` | Mensajes en español (JSON malformado, login, campos no permitidos), `PATCH` sin cambios no altera `updatedAt`, `id_externo` largo → 502, edición sin carga, detalles de UI |
| 12:37 | `47ab330` | Límite de intentos de login por IP (429) |
| 12:39 | `c308511` | Primera identidad visual (luego reemplazada) |
| 12:46 | `dd03d0f` | Logo y colores reales de Alimentos Sevilla (azul `#174577`) |
| 12:49 | `b7b81ee` | Paginación en servidor del listado |
| 12:57 | `b043f38` | Módulo de consulta de notificaciones y menú con dos secciones |
| 12:59 | `d0a973d`, `1ab0ad8` | Ajustes del login (tamaño del logo, panel de marca) |
| 13:06 | `a6b9166` | Historial de cambios (auditoría): quién, qué, cuándo, antes/después |
| 13:11 | `cd1f8f2` | Fecha `dd-mm-aaaa` en el listado |
| 13:15 | `4e0fd21` | CLAUDE.md, bitácora y primera subida a GitHub |
| 13:17 | `e09e613` | Documentación de la API con Swagger/OpenAPI (`/api/docs`) y segunda subida |
| 13:27 | `1b561eb` | Lista de comprobación de entregables obligatorios |
| 13:42 | `350b4cd` | Modelo real de IA opcional: OpenAI `gpt-5.6-luna` con respaldo simulado |
| 13:49 | `d800f5b` | Límite de 50 caracteres en impacto/acción e indicador del modo de IA en la barra |
| 13:56 | `87c713c` | Acción recomendada hasta 400 caracteres (migración) e indicador retirado de la barra |
| 13:59 | `e7665e3` | Fecha y hora `dd-mm-aaaa HH:mm` en los listados |
| 14:08 | `008fe2d` | docker-compose completo: frontend (nginx), backend, notificaciones y Postgres con un solo comando |
| 14:18 | `ef4fe9c` | Docker: crear la base de datos si no existe |
| 14:27 | `e8a0a42` | Servidor MCP: `consultar_solicitudes_pendientes` (solo lectura, con control de acceso) |
| 14:49 | `c807cb4` | Evidencia MCP desde Claude Code (registro, consulta y acceso denegado) |
| 14:59 | — | Verificación desde un clon limpio de GitHub: instalación, BD desde cero, todas las suites, app completa e imágenes Docker |
| 15:00 | `97610db` | Actualización de bitácora, verificación y nota de cierre |
| 15:11 | `fdd2433` | Roles admin/usuario y gestión de usuarios (migración, guard, pestaña Usuarios) |
| 15:21 | `4eede08` | El admin puede cambiar la contraseña de cualquier usuario |
| 15:43 | — | Grabación del video demostrativo (contenedores Docker) |
| 15:55 | — | Enlace del video y cierre de la entrega |

## Decisiones relevantes

- **PostgreSQL local en Docker** en lugar de la base en Railway: el enunciado exige base local
  y reconstruible por el evaluador.
- **NestJS 11** (CommonJS + Jest) en lugar del 12 que instala la CLI por defecto (ESM + Vitest),
  por familiaridad del candidato y compatibilidad con el CLI de TypeORM.
- **Migraciones escritas a mano**: la generada duplicaba tipos enum compartidos.
- **Cookie httpOnly + proxy de Vite**: un solo origen, sin CORS y sin token accesible desde JS.
- **Historial sin FK a solicitudes**: la traza sobrevive a la eliminación.
- **Pruebas e2e en serie**: comparten la base local.

## Verificación al cierre

| Suite | Resultado |
|---|---|
| Backend unitarias (`npm test`) | 50/50 |
| Backend e2e (`npm run test:e2e`) | 74/74 |
| Notificaciones (`npm test`) | 11/11 |
| Frontend (`npm run build`) | compila sin errores |
| MCP (`npm test`) | 9/9 |
| Desde un clon limpio de GitHub | todas las suites en verde, app completa y build de imágenes Docker |
| Recorrido de interfaz (`e2e-ui`) | 34/34 (al cierre de los mínimos) |
