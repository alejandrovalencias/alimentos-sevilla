const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });
const { crearApp } = require('./app');

const host = process.env.NOTIF_HOST || '127.0.0.1';
const port = Number(process.env.NOTIF_PORT || 4001);

const server = crearApp().listen(port, host, () => {
  console.log(`[notificaciones] escuchando en http://${host}:${port}`);
});

const cerrar = () => server.close(() => process.exit(0));
process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);
