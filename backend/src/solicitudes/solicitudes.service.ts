import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { AnalisisIa } from '../analisis/analisis.entity';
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

export interface PaginaSolicitudes {
  items: SolicitudRespuesta[];
  total: number;
  pagina: number;
  porPagina: number;
}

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
    try {
      await this.analisis.generarYGuardar(s.id, s.titulo, s.descripcion);
    } catch (e) {
      this.logger.warn(`No se pudo generar el análisis de ${s.id}: ${e instanceof Error ? e.message : 'error'}`);
    }
    return this.detalle(s.id);
  }

  /** Solo guarda los campos que realmente cambian; sin cambios no toca updatedAt. */
  async actualizar(id: string, dto: ActualizarSolicitudDto): Promise<SolicitudRespuesta> {
    const actual = await this.obtenerOFallar(id);
    const cambios = Object.fromEntries(
      Object.entries(dto).filter(([k, v]) => v !== undefined && actual[k as keyof Solicitud] !== v),
    ) as ActualizarSolicitudDto;
    if (Object.keys(cambios).length === 0) return aRespuesta(actual);
    await this.repo.actualizar(id, cambios);
    return aRespuesta(await this.obtenerOFallar(id));
  }

  async eliminar(id: string): Promise<void> {
    if (!(await this.repo.eliminar(id))) throw new NotFoundException('Solicitud no encontrada');
  }

  async reanalizar(id: string): Promise<AnalisisIa> {
    const s = await this.obtenerOFallar(id);
    return this.analisis.generarYGuardar(s.id, s.titulo, s.descripcion);
  }
}
