const express = require('express');

const PRIORIDADES = ['Baja', 'Media', 'Alta'];

const textoNoVacio = (v) => typeof v === 'string' && v.trim().length > 0;

function esValida(body) {
  return (
    body !== null &&
    typeof body === 'object' &&
    textoNoVacio(body.solicitud_id) &&
    textoNoVacio(body.titulo) &&
    PRIORIDADES.includes(body.prioridad)
  );
}

/**
 * Crea la app del sistema de notificaciones simulado.
 * Cada instancia lleva su propio contador en memoria (NOT-001, NOT-002...).
 */
function crearApp() {
  const app = express();
  let contador = 0;

  app.use(express.json({ limit: '10kb' }));

  app.get('/health', (_req, res) => res.status(200).json({ estado: 'ok' }));

  app.post('/notificaciones', (req, res) => {
    if (!req.is('application/json') || !esValida(req.body)) {
      console.log(`[notificaciones] 400 datos_invalidos`);
      return res.status(400).json({ error: 'datos_invalidos' });
    }
    contador += 1;
    const id = `NOT-${String(contador).padStart(3, '0')}`;
    console.log(`[notificaciones] 201 ${id} para ${req.body.solicitud_id} (${req.body.prioridad})`);
    return res.status(201).json({ id, estado: 'recibida' });
  });

  // JSON malformado u otro error de parseo → mismo contrato de error.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err && (err.type === 'entity.parse.failed' || err.status === 400 || err.status === 413)) {
      return res.status(400).json({ error: 'datos_invalidos' });
    }
    console.error('[notificaciones] error interno');
    return res.status(500).json({ error: 'error_interno' });
  });

  return app;
}

module.exports = { crearApp };
