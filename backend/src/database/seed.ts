import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import { AppDataSource } from './data-source';
import { Usuario } from '../usuarios/usuario.entity';
import { Solicitud } from '../solicitudes/solicitud.entity';
import { AnalisisIa } from '../analisis/analisis.entity';
import { HistorialSolicitud } from '../historial/historial.entity';
import { Area, Estado, Prioridad, Rol } from '../common/catalogos';
import { SimuladoProvider } from '../analisis/providers/simulado.provider';
import { validarAnalisis } from '../analisis/validar-analisis';

/** Solicitudes ficticias: cubren las 4 áreas, los 3 estados y las 3 prioridades. */
const SOLICITUDES: Array<Pick<Solicitud, 'titulo' | 'descripcion' | 'area' | 'estado' | 'prioridad'>> = [
  {
    titulo: 'Error de facturación',
    descripcion: 'El sistema de facturación está caído desde las 8:00 y no se pueden emitir facturas a clientes.',
    area: Area.Tecnologia,
    estado: Estado.Pendiente,
    prioridad: Prioridad.Alta,
  },
  {
    titulo: 'Reembolso de viaje a Medellín',
    descripcion: 'Solicito el reembolso de los gastos de transporte y hotel del viaje comercial de noviembre.',
    area: Area.Finanzas,
    estado: Estado.EnCurso,
    prioridad: Prioridad.Media,
  },
  {
    titulo: 'Vacaciones de fin de año',
    descripcion: 'Quiero solicitar vacaciones del 26 al 30 de diciembre y confirmar mi saldo de días disponibles.',
    area: Area.RecursosHumanos,
    estado: Estado.Resuelta,
    prioridad: Prioridad.Baja,
  },
  {
    titulo: 'Reposición de inventario de bodega',
    descripcion: 'El inventario de empaques de la bodega norte está por agotarse; hay que contactar al proveedor.',
    area: Area.Operaciones,
    estado: Estado.Pendiente,
    prioridad: Prioridad.Media,
  },
  {
    titulo: 'Acceso al correo corporativo',
    descripcion: 'Un nuevo integrante del equipo no tiene acceso al correo ni a la red interna.',
    area: Area.Tecnologia,
    estado: Estado.EnCurso,
    prioridad: Prioridad.Alta,
  },
  {
    titulo: 'Ajuste de presupuesto de marketing',
    descripcion: 'Necesitamos revisar el presupuesto asignado a la campaña del primer trimestre.',
    area: Area.Finanzas,
    estado: Estado.Pendiente,
    prioridad: Prioridad.Baja,
  },
];

async function seed(): Promise<void> {
  const email = process.env.SEED_DEMO_EMAIL;
  const password = process.env.SEED_DEMO_PASSWORD;
  if (!email || !password) {
    throw new Error('Faltan SEED_DEMO_EMAIL / SEED_DEMO_PASSWORD en el .env');
  }

  const simulado = new SimuladoProvider();
  await AppDataSource.initialize();
  // --si-vacio: solo carga datos si la base no tiene usuarios (arranque en Docker sin borrar datos).
  if (process.argv.includes('--si-vacio') && (await AppDataSource.getRepository(Usuario).count()) > 0) {
    console.log('Seed omitido: la base ya tiene datos.');
    await AppDataSource.destroy();
    return;
  }
  try {
    await AppDataSource.transaction(async (m) => {
      await m.query('TRUNCATE historial_solicitudes, notificaciones, analisis_ia, solicitudes, usuarios CASCADE');
      await m.query('ALTER SEQUENCE solicitud_codigo_seq RESTART WITH 1');

      const usuario = await m.save(
        m.create(Usuario, {
          email,
          nombre: 'Usuario Demo',
          rol: Rol.Admin,
          passwordHash: await bcrypt.hash(password, 10),
        }),
      );
      // Segundo usuario, sin permisos de administración, para demostrar los roles.
      const emailOp = process.env.SEED_USUARIO_EMAIL;
      const passOp = process.env.SEED_USUARIO_PASSWORD;
      if (emailOp && passOp) {
        await m.save(m.create(Usuario, { email: emailOp, nombre: 'Operador Demo', rol: Rol.Usuario, passwordHash: await bcrypt.hash(passOp, 10) }));
      }

      for (const datos of SOLICITUDES) {
        const s = await m.save(m.create(Solicitud, { ...datos, creadoPorId: usuario.id }));
        const { codigo } = await m.findOneByOrFail(Solicitud, { id: s.id });
        await m.save(
          m.create(HistorialSolicitud, {
            solicitudId: s.id,
            codigo,
            accion: 'creada',
            usuarioId: usuario.id,
            cambios: Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, { antes: null, despues: v }])),
            detalle: 'Carga inicial de datos',
          }),
        );
        const r = validarAnalisis(await simulado.analizar(datos.titulo, datos.descripcion));
        await m.save(
          m.create(AnalisisIa, {
            solicitudId: s.id,
            categoria: r.categoria,
            area: r.area,
            prioridad: r.prioridad,
            impacto: r.impacto,
            accionRecomendada: r.accion_recomendada,
            origen: simulado.origen,
            modelo: simulado.modelo,
          }),
        );
      }
    });
    console.log(`Seed completado: admin ${email}${process.env.SEED_USUARIO_EMAIL ? `, usuario ${process.env.SEED_USUARIO_EMAIL}` : ''} y ${SOLICITUDES.length} solicitudes.`);
  } finally {
    await AppDataSource.destroy();
  }
}

seed().catch((e: unknown) => {
  console.error('Error en el seed:', e instanceof Error ? e.message : e);
  process.exit(1);
});
