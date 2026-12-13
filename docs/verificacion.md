# Verificación

## Pruebas automatizadas

Requisitos: `docker compose up -d postgres`, migraciones y seed aplicados.

| Comando | Cubre | Resultado (2026-12-13) |
|---|---|---|
| `cd backend && npm test` | Análisis simulado (reglas, tildes, determinismo, HTML), validador de análisis (estructura, catálogos, longitudes), cliente de notificaciones contra servidores HTTP reales (201, cuerpo malformado, 200≠201, 400, servicio detenido, timeout), servicio de notificaciones (registro `enviada`/`fallida` y código HTTP por tipo de fallo) | 30/30 ✔ |
| `cd backend && npm run test:e2e` | Login/logout/me, cookie httpOnly, 401 sin sesión o con cookie manipulada, CRUD completo, filtros, indicadores, validación (espacios, longitudes, catálogo, campos no permitidos), id no uuid → 400, inexistente → 404, HTML guardado literal, PATCH con null → 400 | 23/23 ✔ |
| `cd notificaciones && npm test` | Contrato: 201 con ids incrementales, 400 `datos_invalidos` por cada campo, JSON malformado, cuerpo no JSON | 11/11 ✔ |

## Comprobaciones manuales

Con los tres procesos arriba (ver README §2). Leyenda: **✔ API/e2e/curl** comprobado en la
API; **☐ UI** pendiente de marcar tras el recorrido en navegador (el mismo que se graba en el video).

| # | Paso | Resultado esperado | Resultado |
|---|---|---|---|
| 1 | Abrir `http://localhost:5173/solicitudes` sin sesión | Redirige a `/login` | ☐ UI |
| 2 | `curl -i http://localhost:3000/api/solicitudes` sin cookie | 401 `Sesión no iniciada` | ✔ API + e2e |
| 3 | Login con `demo@sevilla.local` / `Demo1234!` | Entra al listado; 6 solicitudes; Total 6, Pendientes 3 | ✔ API (vía proxy 5173) · ☐ UI |
| 4 | Login con contraseña incorrecta | Alerta "Credenciales inválidas" | ✔ e2e (401) · ☐ UI |
| 5 | Crear "Error de facturación" / "El sistema de facturación está caído, urgente" / Tecnología / Media | Detalle con código `SOL-xxx`, estado Pendiente y análisis **Simulado**: Incidente tecnológico, Tecnología, Alta | ✔ e2e · ☐ UI |
| 6 | En el detalle, pulsar *Aplicar sugerencia* | La prioridad pasa de Media a Alta solo tras el clic | ✔ e2e (crear no cambia la prioridad) · ☐ UI |
| 7 | Reiniciar el backend (`Ctrl+C` y `npm run start:dev`) y recargar | La solicitud sigue ahí (persistencia en PostgreSQL) | ✔ API (datos conservados entre reinicios de la API) |
| 8 | Editar la solicitud y cambiar estado a "En curso" | Cambia el estado y la fecha de actualización | ✔ e2e · ☐ UI |
| 9 | Filtros: Estado = Pendiente, Área = Finanzas; luego *Limpiar filtros* | Solo coincidencias; luego lista completa; lista vacía muestra mensaje | ✔ e2e · ☐ UI |
| 10 | Eliminar → Cancelar; Eliminar → Eliminar | Primero no borra; luego vuelve al listado sin la solicitud | ✔ e2e (DELETE 204 → GET 404) · ☐ UI |
| 11 | Con el servicio de notificaciones arriba, *Enviar notificación* | Alerta verde "Notificación NOT-001 recibida…"; historial "Enviada · NOT-001" | ✔ API (201) · ☐ UI |
| 12 | Petición inválida (ver `docs/peticiones.http`) | 400 `{"error":"datos_invalidos"}` | ✔ curl |
| 13 | Detener el servicio (`Ctrl+C`) y *Enviar notificación* | En < 5 s alerta roja "El servicio de notificaciones no está disponible. Intenta de nuevo."; botón vuelve a estar activo; solicitud intacta; historial "Fallida" | ✔ API (503 en 0,04 s) · ☐ UI |
| 14 | Reiniciar el servicio (`npm start`) y pulsar *Reintentar* | Alerta verde con `NOT-001` (contador en memoria reiniciado); historial: enviada, fallida, enviada | ✔ API · ☐ UI |
| 15 | Crear una solicitud con título `<script>alert(1)</script>` | Se muestra el texto literal, no se ejecuta | ✔ e2e (guardado literal) · ☐ UI |
| 16 | Vista móvil (DevTools 375 px) | Tarjetas en lugar de tabla; formularios en una columna; botón de salir con icono | ☐ UI |
| 17 | Cerrar sesión | Vuelve a `/login`; `/api/auth/me` → 401 | ✔ API · ☐ UI |

Caso de timeout (servicio que acepta la conexión pero no responde): cubierto por la prueba
`servicio que no responde → timeout dentro del límite` (504 en la API, límite 5000 ms).

No se realizaron pruebas con un modelo de IA real (opcional).
