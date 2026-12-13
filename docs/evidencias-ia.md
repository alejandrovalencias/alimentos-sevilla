# Evidencias de uso de IA

## Herramientas

- **Claude Code** (CLI, modelo Claude Opus) con el plugin *superpowers*: análisis del enunciado,
  diseño, plan por tareas, implementación con TDD y redacción de la documentación.
- No se usó IA dentro de la aplicación: el análisis es **simulado** (reglas locales).

Flujo de trabajo: (1) análisis del PDF punto por punto, (2) conversación de diseño con
decisiones del candidato (NestJS, TypeORM + repository, React + MUI + axios + React Router +
react-hook-form, PostgreSQL en Docker, `createdAt`/`updatedAt` en todas las tablas), (3) documento
de diseño revisado por un segundo agente "constructor" que buscó ambigüedades, (4) plan de 10
tareas, (5) implementación tarea a tarea con pruebas primero y un commit por tarea.

## Interacciones relevantes

### 1. Análisis del enunciado y del riesgo de Railway

> **Prompt:** "la idea sería usar nestjs en el backend, reactjs en el front… usar postgresql
> como bd ya que tengo un contenedor en railway…"

- **Aprovechado:** la IA señaló que el enunciado exige "base de datos local" y que el evaluador
  pueda reconstruirla "sin depender de una base privada": apuntar a Railway incumplía un mínimo
  y exponía credenciales.
- **Decisión:** PostgreSQL local en Docker; Railway queda solo como opción cambiando
  `DB_*` en `.env`.
- **Verificación:** lectura del PDF (secciones 1 y 6) y `docker compose up -d postgres` +
  `npm run db:reset` desde cero.

### 2. Revisión del diseño por un segundo agente

> **Prompt (al agente revisor):** "Eres un ingeniero full-stack… lee el documento de diseño y
> reporta solo las preguntas que necesitarías responder antes de planificar…"

- **Aprovechado:** detectó que el contrato del servicio de notificaciones no estaba copiado
  literalmente (riesgo de que el evaluador lo pruebe con `curl` y falle por un nombre de campo)
  y que no estaba claro si área y prioridad eran obligatorias.
- **Corregido:** se incorporó el contrato literal del PDF al diseño y se fijó que área y
  prioridad son obligatorias (el análisis nunca rellena campos).

### 3. Generación del proyecto: versiones incompatibles

> **Prompt:** "si, apruebo el diseño, empecemos"

- **Problema detectado:** `@nestjs/cli@latest` generó NestJS 12 (ESM + Vitest) y `npm i`
  instaló `@nestjs/config` 12 (solo ESM), que rompió Jest con
  `Must use import to load ES Module`.
- **Corregido:** se regeneró con `@nestjs/cli@11` (CommonJS + Jest, la versión que domina el
  candidato) y se fijaron `@nestjs/config@4`, `@nestjs/jwt@11`, `@nestjs/typeorm@11`.
- **Verificación:** `npm run test:e2e` pasó (10/10) tras el cambio.

### 4. Migración generada con errores

- **Problema detectado:** `migration:generate` creó dos veces los tipos enum compartidos
  (`area_enum`, `prioridad_enum`), lo que falla al ejecutarse, y dependía de la extensión
  `uuid-ossp`.
- **Corregido:** migración inicial escrita a mano con enums compartidos, secuencia para el
  código `SOL-001`, `gen_random_uuid()` e índices para los filtros.
- **Verificación:** `npm run db:reset` dos veces seguidas → códigos `SOL-001..SOL-006` en ambas.

## Cómo se comprobó el resultado

- Backend y servicio de notificaciones: cada componente con la prueba primero, vista fallar antes de implementar
  (69 pruebas automatizadas en total, ver [`verificacion.md`](verificacion.md)).
- El flujo de notificaciones se probó contra el proceso real: 201, 400 directo al servicio,
  servicio detenido (503 en 0,04 s, intento registrado como fallido) y reintento tras reiniciar.

### 5. Recorrido de la interfaz con navegador real

> **Prompt:** "has tú mismo la prueba con el navegador, te doy permiso que revises todo el
> funcionamiento"

- **Aprovechado:** la IA escribió `e2e-ui/recorrido.js` (Playwright + Chromium), que recorre
  login, filtros, creación, análisis, aplicar sugerencia, envío/fallo/reintento de
  notificaciones, edición, eliminación, HTML literal, vista móvil y logout, con capturas.
- **Corregido:** la primera ejecución dio 33/34: la comprobación del historial "Fallida" se
  hacía antes de que el detalle se recargara (la captura mostraba que sí aparecía). Se cambió
  a esperar el elemento.
- **Verificación:** 34/34 OK y revisión visual de las capturas de escritorio y móvil.
