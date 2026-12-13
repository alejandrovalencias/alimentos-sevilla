# Entregables obligatorios — lista de comprobación

Revisión punto por punto de la **sección 6 del enunciado** contra lo que contiene el repositorio.

**Leyenda:** ✅ cumplido (con enlace a la evidencia) · ⏳ pendiente · ➖ no aplica (opcional no implementado)

**Repositorio:** https://github.com/alejandrovalencias/alimentos-sevilla

## Resumen

| # | Entregable | Estado |
|---|---|---|
| 1 | [Código fuente completo](#1-código-fuente-completo) | ✅ (falta fijar la versión final, ⏳) |
| 2 | [README reproducible](#2-readme-reproducible) | ✅ |
| 3 | [Base de datos](#3-base-de-datos) | ✅ |
| 4 | [Arquitectura y API](#4-arquitectura-y-api) | ✅ |
| 5 | [Plan de despliegue en nube](#5-plan-de-despliegue-en-nube) | ✅ |
| 6 | [Evidencias de uso de IA](#6-evidencias-de-uso-de-ia) | ✅ |
| 7 | [Verificación](#7-verificación) | ✅ |
| 8 | [Video demostrativo](#8-video-demostrativo) | ⏳ |

---

## 1. Código fuente completo

| Requisito | Estado | Evidencia |
|---|---|---|
| Repositorio accesible para el evaluador | ✅ | https://github.com/alejandrovalencias/alimentos-sevilla (si es privado, dar acceso al evaluador) |
| Incluye frontend | ✅ | [`frontend/`](../frontend) |
| Incluye backend | ✅ | [`backend/`](../backend) |
| Incluye servicio simulado | ✅ | [`notificaciones/`](../notificaciones) |
| Configuración | ✅ | [`.env.example`](../.env.example), [`docker-compose.yml`](../docker-compose.yml) |
| Manifiestos y archivos de bloqueo | ✅ | `package.json` + `package-lock.json` en [`backend/`](../backend/package-lock.json), [`frontend/`](../frontend/package-lock.json), [`notificaciones/`](../notificaciones/package-lock.json) y [`e2e-ui/`](../e2e-ui/package-lock.json) |
| Excluye dependencias, temporales y secretos | ✅ | [`.gitignore`](../.gitignore): `node_modules/`, `dist/`, `.env`, logs. Revisado: no hay `.env` ni claves versionadas |
| Versión entregada identificada (hash del commit) | ⏳ | Al cerrar, anotar el hash del último commit de `main` en el mensaje de entrega y en el [README §10](../README.md#10-nota-de-cierre) |
| Commits durante el trabajo (no uno solo al final) | ✅ | [Historial de commits](https://github.com/alejandrovalencias/alimentos-sevilla/commits/main) (29+ commits) y [bitácora con horas](bitacora-sesion.md) |

## 2. README reproducible

| Requisito | Estado | Evidencia |
|---|---|---|
| Versiones y prerrequisitos | ✅ | [README §1 Prerrequisitos](../README.md#1-prerrequisitos) |
| Comandos para instalar dependencias | ✅ | [README §2 Puesta en marcha](../README.md#2-puesta-en-marcha-desde-cero) (`npm ci` en cada proyecto) |
| Configurar variables | ✅ | [README §2](../README.md#2-puesta-en-marcha-desde-cero) (`cp .env.example .env`) y [§3 Variables de entorno](../README.md#3-variables-de-entorno-env) |
| Preparar la base de datos | ✅ | [README §2](../README.md#2-puesta-en-marcha-desde-cero) (`docker compose up -d postgres`, `npm run migration:run`) |
| Cargar datos ficticios | ✅ | [README §2](../README.md#2-puesta-en-marcha-desde-cero) (`npm run seed`) |
| Iniciar la aplicación | ✅ | [README §2](../README.md#2-puesta-en-marcha-desde-cero) (tres terminales) |
| URL local | ✅ | [README §2](../README.md#2-puesta-en-marcha-desde-cero): http://localhost:5173 |
| Acceso con el usuario de demostración | ✅ | [README §2](../README.md#2-puesta-en-marcha-desde-cero): admin `demo@sevilla.local` / `Demo1234!` y usuario `operador@sevilla.local` / `Operador123` (roles), y cómo cambiarlos |
| Cómo reiniciar los datos | ✅ | [README › Reiniciar los datos](../README.md#reiniciar-los-datos) (`npm run db:reset`) |
| Iniciar y detener el servicio simulado | ✅ | [README › Iniciar y detener el servicio de notificaciones](../README.md#iniciar-y-detener-el-servicio-de-notificaciones) |
| Puertos y configuración local | ✅ | [README (tabla inicial)](../README.md) y [§3](../README.md#3-variables-de-entorno-env): 5173, 3000, 4001, 5432 |
| Flujo obligatorio sin cuentas externas ni claves | ✅ | Todo local (Docker + Node); análisis simulado con `AI_MODE=simulado` por defecto |
| Modelo real documentado por separado | ✅ | [README §4.1 Modelo real de IA (opcional)](../README.md#41-modelo-real-de-ia-opcional) (`AI_MODE=openai`, por defecto `simulado`) |

## 3. Base de datos

| Requisito | Estado | Evidencia |
|---|---|---|
| Esquema o migraciones | ✅ | [`backend/src/database/migrations/`](../backend/src/database/migrations) (inicial + historial de cambios) |
| Script de datos iniciales | ✅ | [`backend/src/database/seed.ts`](../backend/src/database/seed.ts): usuario demo + 6 solicitudes |
| Relaciones principales explicadas | ✅ | [README › Modelo de datos](../README.md#modelo-de-datos) |
| Reconstruible sin el equipo ni una base privada | ✅ | PostgreSQL en Docker ([`docker-compose.yml`](../docker-compose.yml)) + `npm run db:reset`. Probado desde un clon limpio |

## 4. Arquitectura y API

| Requisito | Estado | Evidencia |
|---|---|---|
| Diagrama: frontend, backend, BD, análisis local y servicio simulado | ✅ | [README §4 Arquitectura](../README.md#4-arquitectura) (diagrama Mermaid) |
| Método y ruta de cada endpoint | ✅ | [README §5 API](../README.md#5-api) (tabla) y **Swagger** en http://localhost:3000/api/docs |
| Autenticación | ✅ | [README §5](../README.md#5-api) (cookie httpOnly `access_token`) y Swagger |
| Ejemplos de petición/respuesta | ✅ | [README §5](../README.md#5-api), Swagger (ejemplos por endpoint) y [`docs/peticiones.http`](peticiones.http) |
| Errores principales | ✅ | [README §5](../README.md#5-api) (400, 401, 404, 429, 502, 503, 504) y Swagger |
| Contrato del servicio simulado | ✅ | [README › Servicio de notificaciones (contrato)](../README.md#servicio-de-notificaciones-contrato) |
| MCP: cómo iniciarlo y probarlo | ✅ | [`docs/mcp.md`](mcp.md): inicio, configuración de cliente (Claude Code / Desktop), pruebas y evidencia de invocación (capturas desde Claude Code en [`docs/evidencias/`](evidencias)); resumen en [README §5.1](../README.md#51-servidor-mcp) |

## 5. Plan de despliegue en nube

| Requisito | Estado | Evidencia |
|---|---|---|
| Máximo media página en el README | ✅ | [README §8 Plan de despliegue en nube (AWS)](../README.md#8-plan-de-despliegue-en-nube-aws) |
| Servicios por componente | ✅ | S3 + CloudFront (frontend), ECS Fargate + ALB (backend y notificaciones), RDS PostgreSQL |
| Manejo de secretos | ✅ | AWS Secrets Manager |
| HTTPS | ✅ | ACM en CloudFront y ALB |
| Base de datos y copias de seguridad | ✅ | RDS Multi-AZ, backups automáticos y PITR |
| Registros y monitoreo | ✅ | CloudWatch Logs, métricas, alarmas y SNS |
| Soporte cuando algo falle | ✅ | Runbook por alarma, rollback y restauración |

## 6. Evidencias de uso de IA

| Requisito | Estado | Evidencia |
|---|---|---|
| Herramientas utilizadas | ✅ | [`docs/evidencias-ia.md` › Herramientas](evidencias-ia.md) |
| Entre 2 y 4 ejemplos de prompts o interacciones | ✅ | [`docs/evidencias-ia.md`](evidencias-ia.md): 4 ejemplos |
| Qué se aprovechó, qué se corrigió y cómo se comprobó | ✅ | En cada ejemplo de [`docs/evidencias-ia.md`](evidencias-ia.md) |
| Guía del repositorio para asistentes de IA (extra) | ✅ | [`CLAUDE.md`](../CLAUDE.md) |

## 7. Verificación

| Requisito | Estado | Evidencia |
|---|---|---|
| Comandos de pruebas automatizadas | ✅ | [README §6](../README.md#6-verificación) y [`docs/verificacion.md`](verificacion.md): backend unitarias y e2e, servicio de notificaciones y recorrido de UI |
| Acceso protegido | ✅ | [`docs/verificacion.md`](verificacion.md), pasos 1, 2 y 17 |
| Creación y persistencia | ✅ | [`docs/verificacion.md`](verificacion.md), pasos 5 y 7 |
| Edición / eliminación | ✅ | [`docs/verificacion.md`](verificacion.md), pasos 8 y 10 |
| Filtros | ✅ | [`docs/verificacion.md`](verificacion.md), paso 9 |
| Análisis local | ✅ | [`docs/verificacion.md`](verificacion.md), pasos 5 y 6 |
| API simulada: 201 | ✅ | [`docs/verificacion.md`](verificacion.md), paso 11 |
| API simulada: 400 | ✅ | [`docs/verificacion.md`](verificacion.md), paso 12, y [`docs/peticiones.http`](peticiones.http) |
| API simulada: servicio detenido | ✅ | [`docs/verificacion.md`](verificacion.md), paso 13 |
| Reintento exitoso tras reiniciar el servicio | ✅ | [`docs/verificacion.md`](verificacion.md), paso 14 |
| Pruebas con IA real identificadas | ✅ | [`docs/verificacion.md` › Prueba opcional con IA real](verificacion.md#prueba-opcional-con-ia-real-openai) |

## 8. Video demostrativo

| Requisito | Estado | Evidencia |
|---|---|---|
| Máximo 5 minutos, archivo o enlace accesible | ⏳ | _(pendiente: añadir el enlace aquí y en el [README §10](../README.md#10-nota-de-cierre))_ |
| Muestra el acceso | ⏳ | — |
| Una solicitud recorriendo el flujo principal | ⏳ | — |
| Su análisis de IA, identificando que es **simulado** | ⏳ | — |
| Filtros e indicadores | ⏳ | — |
| Envío HTTP al servicio local, incluido el fallo al detenerlo | ⏳ | — |

Guion sugerido para el video: [flujo de prueba manual](verificacion.md#comprobaciones-manuales) (pasos 1 a 14).

---

## Pendientes antes de entregar

1. ⏳ **Grabar el video** (≤ 5 min) y pegar el enlace en la sección 8 de este documento y en el README §10.
2. ⏳ **Fijar la versión entregada:** anotar el hash del último commit de `main` en el README §10 y en el mensaje de entrega.
3. Si el repositorio es privado, **dar acceso al evaluador**.
