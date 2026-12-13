import { BadGatewayException, GatewayTimeoutException, ServiceUnavailableException } from '@nestjs/common';
import { Prioridad } from '../common/catalogos';
import { Solicitud } from '../solicitudes/solicitud.entity';
import { NotificacionError } from './notificaciones.client';
import { NotificacionesService } from './notificaciones.service';

const solicitud = { id: 'uuid-1', codigo: 'SOL-007', titulo: 'Error de facturación', prioridad: Prioridad.Alta } as Solicitud;

function montar(enviar: jest.Mock) {
  const guardadas: Record<string, unknown>[] = [];
  const repo = {
    registrar: jest.fn((d: Record<string, unknown>) => {
      guardadas.push(d);
      return Promise.resolve({ id: 'n1', ...d });
    }),
  };
  const solicitudes = { obtenerOFallar: jest.fn().mockResolvedValue(solicitud) };
  const historial = { registrar: jest.fn().mockResolvedValue(undefined) };
  const service = new NotificacionesService({ enviar } as never, repo as never, solicitudes as never, historial as never);
  return { service, guardadas, enviar, historial };
}

describe('NotificacionesService', () => {
  it('éxito → envía el código como solicitud_id, registra enviada y deja traza', async () => {
    const { service, guardadas, enviar, historial } = montar(jest.fn().mockResolvedValue({ id: 'NOT-001', estado: 'recibida' }));
    const r = await service.enviar('uuid-1', 'usuario-1');
    expect(enviar).toHaveBeenCalledWith({ solicitud_id: 'SOL-007', titulo: 'Error de facturación', prioridad: 'Alta' });
    expect(guardadas).toEqual([{ solicitudId: 'uuid-1', resultado: 'enviada', idExterno: 'NOT-001', detalleError: null }]);
    expect(r).toMatchObject({ id_externo: 'NOT-001', estado: 'recibida' });
    expect(historial.registrar).toHaveBeenCalledWith({
      solicitudId: 'uuid-1',
      codigo: 'SOL-007',
      accion: 'notificacion_enviada',
      usuarioId: 'usuario-1',
      detalle: 'Recibida como NOT-001',
    });
  });

  it.each([
    ['caido', ServiceUnavailableException, 'El servicio de notificaciones no está disponible. Intenta de nuevo.'],
    ['timeout', GatewayTimeoutException, 'El servicio de notificaciones no respondió en 5 segundos.'],
    ['invalida', BadGatewayException, 'Respuesta inválida del servicio de notificaciones.'],
    ['rechazada', BadGatewayException, 'El servicio de notificaciones rechazó los datos enviados.'],
  ] as const)('%s → registra fallida y la traza antes de lanzar', async (tipo, Excepcion, mensaje) => {
    const { service, guardadas, historial } = montar(jest.fn().mockRejectedValue(new NotificacionError(tipo)));
    await expect(service.enviar('uuid-1', 'usuario-1')).rejects.toThrow(Excepcion);
    expect(guardadas).toEqual([{ solicitudId: 'uuid-1', resultado: 'fallida', idExterno: null, detalleError: mensaje }]);
    expect(historial.registrar).toHaveBeenCalledWith(
      expect.objectContaining({ accion: 'notificacion_fallida', usuarioId: 'usuario-1', detalle: mensaje }),
    );
  });
});
