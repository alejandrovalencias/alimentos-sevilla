import { Injectable } from '@nestjs/common';
import { Pagina } from '../common/paginacion.dto';
import { FiltrosNotificacionDto } from './dto/filtros-notificacion.dto';
import { NotificacionesRepository } from './notificaciones.repository';

export interface NotificacionRespuesta {
  id: string;
  resultado: 'enviada' | 'fallida';
  idExterno: string | null;
  detalleError: string | null;
  createdAt: Date;
  solicitud: { id: string; codigo: string; titulo: string; prioridad: string; estado: string };
}

/** Consulta de solo lectura de los intentos de notificación guardados. */
@Injectable()
export class NotificacionesConsultaService {
  constructor(private readonly repo: NotificacionesRepository) {}

  async listar(filtros: FiltrosNotificacionDto): Promise<Pagina<NotificacionRespuesta>> {
    const [filas, total] = await this.repo.listar(filtros);
    return {
      items: filas.map((n) => ({
        id: n.id,
        resultado: n.resultado,
        idExterno: n.idExterno,
        detalleError: n.detalleError,
        createdAt: n.createdAt,
        solicitud: {
          id: n.solicitud!.id,
          codigo: n.solicitud!.codigo,
          titulo: n.solicitud!.titulo,
          prioridad: n.solicitud!.prioridad,
          estado: n.solicitud!.estado,
        },
      })),
      total,
      pagina: filtros.pagina,
      porPagina: filtros.porPagina,
    };
  }

  indicadores() {
    return this.repo.contarIndicadores();
  }
}
