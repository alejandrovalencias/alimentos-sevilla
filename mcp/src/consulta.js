import bcrypt from 'bcryptjs';
import pg from 'pg';

/** Catálogos (iguales a backend/src/common/catalogos.ts). */
export const AREAS = ['Tecnología', 'Finanzas', 'Recursos Humanos', 'Operaciones'];
export const PRIORIDADES = ['Baja', 'Media', 'Alta'];

/**
 * Pool a la MISMA base de datos de la aplicación, en modo SOLO LECTURA:
 * toda transacción arranca con default_transaction_read_only=on, así que Postgres
 * rechaza cualquier INSERT/UPDATE/DELETE aunque el código lo intentara.
 */
export function crearPool(env) {
  return new pg.Pool({
    host: env.DB_HOST ?? 'localhost',
    port: Number(env.DB_PORT ?? 5432),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    max: 2,
    options: '-c default_transaction_read_only=on',
    application_name: 'mcp-solicitudes',
  });
}

/** Valida email + contraseña contra la tabla usuarios (bcrypt), como el login de la app. */
export async function autenticar(pool, email, password) {
  if (!email || !password) return null;
  const { rows } = await pool.query(
    'SELECT id, email, nombre, password_hash FROM usuarios WHERE LOWER(email) = LOWER($1)',
    [email],
  );
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password, u.password_hash))) return null;
  return { id: u.id, email: u.email, nombre: u.nombre };
}

/** Solicitudes en estado Pendiente (más recientes primero), con filtros opcionales. Consultas parametrizadas. */
export async function consultarPendientes(pool, { area, prioridad, limite = 20 } = {}) {
  const condiciones = ["s.estado = 'Pendiente'"];
  const params = [];
  if (area) {
    params.push(area);
    condiciones.push(`s.area = $${params.length}`);
  }
  if (prioridad) {
    params.push(prioridad);
    condiciones.push(`s.prioridad = $${params.length}`);
  }
  const where = condiciones.join(' AND ');
  const total = Number((await pool.query(`SELECT count(*) FROM solicitudes s WHERE ${where}`, params)).rows[0].count);
  params.push(limite);
  const { rows } = await pool.query(
    `SELECT s.codigo, s.titulo, s.area, s.prioridad, s.estado, s.created_at AS creada, u.nombre AS creada_por
       FROM solicitudes s JOIN usuarios u ON u.id = s.creado_por_id
      WHERE ${where}
      ORDER BY s.created_at DESC, s.codigo DESC
      LIMIT $${params.length}`,
    params,
  );
  return {
    total,
    solicitudes: rows.map((r) => ({ ...r, creada: new Date(r.creada).toISOString() })),
  };
}
