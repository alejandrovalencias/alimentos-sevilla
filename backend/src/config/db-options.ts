import { DataSourceOptions } from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity';
import { Solicitud } from '../solicitudes/solicitud.entity';
import { AnalisisIa } from '../analisis/analisis.entity';
import { Notificacion } from '../notificaciones/notificacion.entity';
import { HistorialSolicitud } from '../historial/historial.entity';

/** Opciones de conexión compartidas por la app, el CLI de migraciones y el seed. */
export function dbOptions(env: NodeJS.ProcessEnv = process.env): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST ?? 'localhost',
    port: Number(env.DB_PORT ?? 5432),
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    entities: [Usuario, Solicitud, AnalisisIa, Notificacion, HistorialSolicitud],
    migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
    uuidExtension: 'pgcrypto',
    synchronize: false,
    logging: false,
  };
}
