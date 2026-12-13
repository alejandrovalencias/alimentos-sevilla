import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { loadEnv } from '../config/load-env';
import { dbOptions } from '../config/db-options';

loadEnv();

/** DataSource usado por el CLI de TypeORM (migraciones) y el seed. */
export const AppDataSource = new DataSource(dbOptions());
