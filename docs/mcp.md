# Servidor MCP — consultar solicitudes pendientes

Reto recomendado (sección 5 del enunciado): servidor de **Model Context Protocol** con **una sola
herramienta** de solo lectura que consulta las solicitudes pendientes en **la misma base de datos**
de la aplicación, respetando el control de acceso.

## Qué expone

| Herramienta | Descripción | Argumentos (opcionales) |
|---|---|---|
| `consultar_solicitudes_pendientes` | Solicitudes en estado **Pendiente**, más recientes primero. Devuelve texto legible y datos estructurados (`total`, `solicitudes[]`: código, título, área, prioridad, estado, fecha, creador). Anotada `readOnlyHint: true` | `area` (catálogo), `prioridad` (Baja/Media/Alta), `limite` (1–50, por defecto 20) |

- Código: [`mcp/src/server.js`](../mcp/src/server.js) (servidor) y [`mcp/src/consulta.js`](../mcp/src/consulta.js) (datos y acceso).
- Transporte **stdio** con el SDK oficial `@modelcontextprotocol/sdk`.

## Control de acceso

1. **Autenticación:** la herramienta solo responde si `MCP_EMAIL` / `MCP_PASSWORD` corresponden a un
   usuario de la aplicación (verificado con bcrypt contra la tabla `usuarios`, como el login). Si no →
   `isError` con "Acceso denegado" y **ningún dato**.
2. **Solo lectura:** la conexión a PostgreSQL abre todas las transacciones con
   `default_transaction_read_only=on`: aunque el código intentara escribir, Postgres lo rechaza.
3. **Consultas parametrizadas**, argumentos validados con esquema (zod) y un límite máximo de 50 filas.
4. Los títulos son texto de usuarios: la descripción de la herramienta indica tratarlos como datos.

## Ejecución

Requisitos: PostgreSQL arriba (`docker compose up -d postgres`, o el compose completo) y el `.env`
de la raíz con `DB_*`, `MCP_EMAIL` y `MCP_PASSWORD` (vienen en `.env.example`).

```bash
cd mcp
npm ci
npm start          # inicia el servidor por stdio (lo normal es que lo lance el cliente MCP)
npm test           # 9 pruebas: acceso a datos + servidor real con el cliente oficial del SDK
npm run invocar    # evidencia: lista la herramienta y la invoca (admite area=… prioridad=… limite=…)
```

## Configurar un cliente compatible

**Claude Code** (desde la raíz del repositorio):

```bash
claude mcp add alimentos-sevilla -- node mcp/src/server.js
```

o crear a mano un `.mcp.json` en la raíz:

```json
{
  "mcpServers": {
    "alimentos-sevilla": { "command": "node", "args": ["mcp/src/server.js"] }
  }
}
```

**Claude Desktop** (`claude_desktop_config.json`, ruta absoluta):

```json
{
  "mcpServers": {
    "alimentos-sevilla": {
      "command": "node",
      "args": ["<ruta-del-repositorio>/mcp/src/server.js"]
    }
  }
}
```

Las credenciales y la conexión se leen del `.env` de la raíz; no hace falta ponerlas en la
configuración del cliente. Luego, en el chat: *"¿Qué solicitudes pendientes de Tecnología hay?"*.

## Evidencia de invocación

### Desde Claude Code (cliente compatible)

Servidor registrado con `claude mcp add alimentos-sevilla -- node mcp/src/server.js` (`claude mcp
list` → `alimentos-sevilla: node mcp/src/server.js - ✔ Connected`) e invocado desde Claude Code 2.1.346
el 13-12-2026. Las capturas se renderizaron a partir de la salida real de
`claude -p … --output-format stream-json`: la llamada y el resultado de la herramienta son literales.

**Consulta con credenciales válidas** — Claude llama a la herramienta con `{"prioridad":"Alta"}` y
responde con las 2 pendientes de prioridad Alta:

![Claude Code invocando consultar_solicitudes_pendientes](evidencias/mcp-claude-code-consulta.png)

**Control de acceso** — misma pregunta con `MCP_PASSWORD` incorrecta: la herramienta responde
`is_error: true` con "Acceso denegado" y no devuelve ningún dato:

![Claude Code: acceso denegado](evidencias/mcp-claude-code-acceso-denegado.png)

### Con el cliente oficial del SDK

Cliente MCP oficial (SDK, stdio) contra el servidor real — `npm run invocar` (2026-12-13):

```text
== tools/list
- consultar_solicitudes_pendientes (readOnlyHint: true) · argumentos: area, prioridad, limite

== tools/call consultar_solicitudes_pendientes {"limite":5}
5 solicitudes pendientes:
- SOL-193 · Prueba pantalla de pc · Tecnología · prioridad Media · creada 13-12-2026 13:52 por Usuario Demo
- SOL-007 · Error al inicial el computador · Finanzas · prioridad Alta · creada 13-12-2026 12:20 por Usuario Demo
- SOL-006 · Ajuste de presupuesto de marketing · Finanzas · prioridad Baja · creada 13-12-2026 12:09 por Usuario Demo
- SOL-004 · Reposición de inventario de bodega · Operaciones · prioridad Media · creada 13-12-2026 12:09 por Usuario Demo
- SOL-001 · Error de facturación · Tecnología · prioridad Alta · creada 13-12-2026 12:09 por Usuario Demo

== tools/list
- consultar_solicitudes_pendientes (readOnlyHint: true) · argumentos: area, prioridad, limite

== tools/call consultar_solicitudes_pendientes {"area":"Tecnología","prioridad":"Alta"}
1 solicitud pendiente (área Tecnología, prioridad Alta):
- SOL-001 · Error de facturación · Tecnología · prioridad Alta · creada 13-12-2026 12:09 por Usuario Demo

$ MCP_PASSWORD=incorrecta npm run invocar
== tools/list
- consultar_solicitudes_pendientes (readOnlyHint: true) · argumentos: area, prioridad, limite

== tools/call consultar_solicitudes_pendientes {}
ERROR: Acceso denegado: configura MCP_EMAIL y MCP_PASSWORD con un usuario válido de la aplicación.
```

Pruebas automatizadas (`npm test`): 9/9 — herramienta única y de solo lectura; solo devuelve
`Pendiente` y en orden; filtros y límite; acceso denegado con credenciales inválidas (sin datos);
argumentos fuera de catálogo rechazados; escritura rechazada por la conexión de solo lectura.
