import { Client } from 'pg';
import { loadEnv } from '../config/load-env';

loadEnv();

/**
 * Crea la base de datos DB_NAME si no existe (p. ej. tras un DROP DATABASE con el volumen
 * de Docker intacto, caso en el que Postgres no la recrea). Se conecta a la base de
 * mantenimiento "postgres". Es idempotente.
 */
async function crearBdSiNoExiste(): Promise<void> {
  const nombre = process.env.DB_NAME;
  if (!nombre) throw new Error('Falta DB_NAME en el .env');
  const cliente = new Client({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres',
  });
  await cliente.connect();
  try {
    const { rowCount } = await cliente.query('SELECT 1 FROM pg_database WHERE datname = $1', [nombre]);
    if (rowCount) {
      console.log(`Base de datos "${nombre}" ya existe.`);
      return;
    }
    // CREATE DATABASE no admite parámetros: se escapa el identificador.
    await cliente.query(`CREATE DATABASE "${nombre.replace(/"/g, '""')}"`);
    console.log(`Base de datos "${nombre}" creada.`);
  } finally {
    await cliente.end();
  }
}

crearBdSiNoExiste().catch((e: unknown) => {
  console.error('No se pudo verificar/crear la base de datos:', e instanceof Error ? e.message : e);
  process.exit(1);
});
