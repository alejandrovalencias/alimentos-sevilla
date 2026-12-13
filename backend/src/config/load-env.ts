import { config } from 'dotenv';
import { resolve } from 'path';

/** Carga el .env único de la raíz del repo (y uno local opcional). */
export function loadEnv(): void {
  config({ path: resolve(__dirname, '../../../.env'), quiet: true });
  config({ path: resolve(__dirname, '../../.env'), quiet: true });
}
