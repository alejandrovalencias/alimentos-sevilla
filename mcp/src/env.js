import { config } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Carga el .env único de la raíz del repositorio (no pisa variables ya definidas). */
export function cargarEnv() {
  const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  config({ path: resolve(raiz, '.env'), quiet: true });
}
