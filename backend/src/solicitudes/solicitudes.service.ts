import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { AnalisisIa } from '../analisis/analisis.entity';
import { Pagina } from '../common/paginacion.dto';
import { diferencias, EntradaHistorialRespuesta, HistorialService } from '../historial/historial.service';
import { AnalisisService } from '../analisis/analisis.service';
import { Notificacion } from '../notificaciones/notificacion.entity';
import { ActualizarSolicitudDto } from './dto/actualizar-solicitud.dto';
import { CrearSolicitudDto } from './dto/crear-solicitud.dto';
import { FiltrosSolicitudDto } from './dto/filtros-solicitud.dto';
import { Solicitud } from './solicitud.entity';
import { SolicitudesRepository } from './solicitudes.repository';

/** Forma de la solicitud que devuelve la API. */
export interface SolicitudRespuesta {
  id: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  area: string;
  estado: string;
  prioridad: string;
  creadoPor: { id: string; nombre: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

export type PaginaSolicitudes = Pagina<SolicitudRespuesta>;

export interface SolicitudDetalle extends SolicitudRespuesta {
  analisis: AnalisisIa | null;
  notificaciones: Notificacion[];
}

function aRespuesta(s: Solicitud): SolicitudRespuesta {
  return {
    id: s.id,
    codigo: s.codigo,
    titulo: s.titulo,
    descripcion: s.descripcion,
    area: s.area,
    estado: s.estado,
    prioridad: s.prioridad,
    creadoPor: s.creadoPor ? { id: s.creadoPor.id, nombre: s.creadoPor.nombre } : null,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

@Injectable()
export class SolicitudesService {
  private readonly logger = new Logger(SolicitudesService.name);

  constructor(
    private readonly repo: SolicitudesRepository,
    private readonly analisis: AnalisisService,
    private readonly historial: HistorialService,
  ) {}

  async listar(filtros: FiltrosSolicitudDto): Promise<PaginaSolicitudes> {
    const [filas, total] = await this.repo.listar(filtros);
    return { items: filas.map(aRespuesta), total, pagina: filtros.pagina, porPagina: filtros.porPagina };
  }

  indicadores(): Promise<{ total: number; pendientes: number }> {
    return this.repo.contarIndicadores();
  }

  async obtenerOFallar(id: string): Promise<Solicitud> {
    const s = await this.repo.buscarPorId(id);
    if (!s) throw new NotFoundException('Solicitud no encontrada');
    return s;
  }

  async detalle(id: string): Promise<SolicitudDetalle> {
    const s = await this.obtenerOFallar(id);
    return {
      ...aRespuesta(s),
      analisis: await this.analisis.ultimoDe(id),
      notificaciones: s.notificaciones ?? [],
    };
  }

  /** Crea la solicitud y genera su análisis. Si el análisis falla, la solicitud se conserva. */
  async crear(dto: CrearSolicitudDto, usuarioId: string): Promise<SolicitudDetalle> {
    const s = await this.repo.crear({ ...dto, creadoPorId: usuarioId });
    const creada = await this.obtenerOFallar(s.id);
    await this.historial.registrar({
      solicitudId: s.id,
      codigo: creada.codigo,
      accion: 'creada',
      usuarioId,
      cambios: diferencias({}, { titulo: creada.titulo, descripcion: creada.descripcion, area: creada.area, prioridad: creada.prioridad, estado: creada.estado }),
    });
    try {
      await this.analisis.generarYGuardar(s.id, s.titulo, s.descripcion);
    } catch (e) {
      this.logger.warn(`No se pudo generar el análisis de ${s.id}: ${e instanceof Error ? e.message : 'error'}`);
    }
    return this.detalle(s.id);
  }

  /** Solo guarda los campos que realmente cambian; sin cambios no toca updatedAt. */
  async actualizar(id: string, dto: ActualizarSolicitudDto, usuarioId: string): Promise<SolicitudRespuesta> {
    const actual = await this.obtenerOFallar(id);
    const cambios = Object.fromEntries(
      Object.entries(dto).filter(([k, v]) => v !== undefined && actual[k as keyof Solicitud] !== v),
    ) as ActualizarSolicitudDto;
    if (Object.keys(cambios).length === 0) return aRespuesta(actual);
    await this.repo.actualizar(id, cambios);
    await this.historial.registrar({
      solicitudId: id,
      codigo: actual.codigo,
      accion: 'actualizada',
      usuarioId,
      cambios: diferencias(actual as unknown as Record<string, unknown>, cambios as Record<string, unknown>),
    });
    return aRespuesta(await this.obtenerOFallar(id));
  }

  async eliminar(id: string, usuarioId: string): Promise<void> {
    const s = await this.obtenerOFallar(id);
    await this.repo.eliminar(id);
    await this.historial.registrar({ solicitudId: id, codigo: s.codigo, accion: 'eliminada', usuarioId, detalle: s.titulo });
  }

  async reanalizar(id: string, usuarioId: string): Promise<AnalisisIa> {
    const s = await this.obtenerOFallar(id);
    const a = await this.analisis.generarYGuardar(s.id, s.titulo, s.descripcion);
    await this.historial.registrar({
      solicitudId: id,
      codigo: s.codigo,
      accion: 'analisis_regenerado',
      usuarioId,
      detalle: `Sugerencia: ${a.categoria}, ${a.area}, prioridad ${a.prioridad}`,
    });
    return a;
  }

  /** Traza de la solicitud. Funciona aunque ya se haya eliminado; 404 si no hay nada que mostrar. */
  async historialDe(id: string): Promise<EntradaHistorialRespuesta[]> {
    const entradas = await this.historial.listarDe(id);
    if (entradas.length === 0) await this.obtenerOFallar(id);
    return entradas;
  }
}
