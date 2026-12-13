import axios, { AxiosError } from 'axios';
import { Prioridad } from '../common/catalogos';

export interface PeticionNotificacion {
  solicitud_id: string;
  titulo: string;
  prioridad: Prioridad;
}

export interface RespuestaNotificacion {
  id: string;
  estado: 'recibida';
}

export type TipoFalloNotificacion = 'caido' | 'timeout' | 'invalida' | 'rechazada';

export class NotificacionError extends Error {
  constructor(readonly tipo: TipoFalloNotificacion) {
    super(`Fallo de notificación: ${tipo}`);
    this.name = 'NotificacionError';
  }
}

export const NOTIFICACIONES_CLIENT = Symbol('NOTIFICACIONES_CLIENT');

function esRespuestaValida(b: unknown): b is RespuestaNotificacion {
  if (typeof b !== 'object' || b === null) return false;
  const o = b as Record<string, unknown>;
  // 40 = longitud de la columna notificaciones.id_externo.
  return typeof o.id === 'string' && o.id.trim().length > 0 && o.id.length <= 40 && o.estado === 'recibida';
}

/**
 * Cliente HTTP del sistema de notificaciones externo (otro proceso/puerto).
 * Espera como máximo `timeoutMs` (5 s por defecto) y valida la respuesta.
 */
export class NotificacionesClient {
  constructor(
    private readonly baseUrl: string,
    readonly timeoutMs = 5000,
  ) {}

  async enviar(p: PeticionNotificacion): Promise<RespuestaNotificacion> {
    let status: number;
    let data: unknown;
    try {
      const r = await axios.post(`${this.baseUrl.replace(/\/$/, '')}/notificaciones`, p, {
        headers: { 'Content-Type': 'application/json' },
        timeout: this.timeoutMs,
        // Límite total también para conexiones que se quedan colgadas.
        signal: AbortSignal.timeout(this.timeoutMs),
        validateStatus: () => true,
      });
      status = r.status;
      data = r.data;
    } catch (e) {
      const code = (e as AxiosError).code;
      if (code === 'ECONNABORTED' || code === 'ETIMEDOUT' || code === 'ERR_CANCELED') {
        throw new NotificacionError('timeout');
      }
      throw new NotificacionError('caido');
    }

    if (status === 400) throw new NotificacionError('rechazada');
    if (status !== 201 || !esRespuestaValida(data)) throw new NotificacionError('invalida');
    return { id: data.id, estado: 'recibida' };
  }
}
