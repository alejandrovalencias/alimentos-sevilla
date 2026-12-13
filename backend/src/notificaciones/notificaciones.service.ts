import {
  BadGatewayException,
  GatewayTimeoutException,
  HttpException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HistorialService } from '../historial/historial.service';
import { SolicitudesService } from '../solicitudes/solicitudes.service';
import { Notificacion } from './notificacion.entity';
import { NOTIFICACIONES_CLIENT, NotificacionError, NotificacionesClient, TipoFalloNotificacion } from './notificaciones.client';
import { NotificacionesRepository } from './notificaciones.repository';

const FALLOS: Record<TipoFalloNotificacion, { mensaje: string; excepcion: (m: string) => HttpException }> = {
  caido: {
    mensaje: 'El servicio de notificaciones no está disponible. Intenta de nuevo.',
    excepcion: (m) => new ServiceUnavailableException(m),
  },
  timeout: {
    mensaje: 'El servicio de notificaciones no respondió en 5 segundos.',
    excepcion: (m) => new GatewayTimeoutException(m),
  },
  invalida: {
    mensaje: 'Respuesta inválida del servicio de notificaciones.',
    excepcion: (m) => new BadGatewayException(m),
  },
  rechazada: {
    mensaje: 'El servicio de notificaciones rechazó los datos enviados.',
    excepcion: (m) => new BadGatewayException(m),
  },
};

@Injectable()
export class NotificacionesService {
  private readonly logger = new Logger(NotificacionesService.name);

  constructor(
    @Inject(NOTIFICACIONES_CLIENT) private readonly client: NotificacionesClient,
    private readonly repo: NotificacionesRepository,
    private readonly solicitudes: SolicitudesService,
    private readonly historial: HistorialService,
  ) {}

  /** Envía la solicitud al sistema externo y registra el intento (éxito o fallo). */
  async enviar(solicitudId: string, usuarioId: string): Promise<{ id_externo: string; estado: 'recibida'; notificacion: Notificacion }> {
    const s = await this.solicitudes.obtenerOFallar(solicitudId);
    try {
      const r = await this.client.enviar({ solicitud_id: s.codigo, titulo: s.titulo, prioridad: s.prioridad });
      const notificacion = await this.repo.registrar({
        solicitudId: s.id,
        resultado: 'enviada',
        idExterno: r.id,
        detalleError: null,
      });
      await this.historial.registrar({
        solicitudId: s.id,
        codigo: s.codigo,
        accion: 'notificacion_enviada',
        usuarioId,
        detalle: `Recibida como ${r.id}`,
      });
      return { id_externo: r.id, estado: r.estado, notificacion };
    } catch (e) {
      if (!(e instanceof NotificacionError)) throw e;
      const fallo = FALLOS[e.tipo];
      this.logger.warn(`Notificación de ${s.codigo} fallida: ${e.tipo}`);
      await this.repo.registrar({ solicitudId: s.id, resultado: 'fallida', idExterno: null, detalleError: fallo.mensaje });
      await this.historial.registrar({ solicitudId: s.id, codigo: s.codigo, accion: 'notificacion_fallida', usuarioId, detalle: fallo.mensaje });
      throw fallo.excepcion(fallo.mensaje);
    }
  }
}
