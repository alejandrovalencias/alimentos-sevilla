import { BadRequestException, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioSesion } from '../auth/usuario-actual.decorator';
import { ApiCookieAuth, ApiCreatedResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Api401, ApiId, ejemploError } from '../common/swagger-respuestas';
import { COOKIE_AUTH } from '../swagger';
import { NotificacionesService } from './notificaciones.service';

@ApiTags('Notificaciones')
@ApiCookieAuth(COOKIE_AUTH)
@Api401()
@Controller('solicitudes/:id/notificaciones')
export class NotificacionesController {
  constructor(private readonly notificaciones: NotificacionesService) {}

  @ApiOperation({
    summary: 'Enviar notificación al sistema externo',
    description:
      'Llama por HTTP a `POST {NOTIFICACIONES_URL}/notificaciones` con `{ solicitud_id: codigo, titulo, prioridad }`, espera como máximo 5 s y valida la respuesta. Cada intento (enviado o fallido) queda registrado.',
  })
  @ApiCreatedResponse({
    schema: {
      example: {
        id_externo: 'NOT-001',
        estado: 'recibida',
        notificacion: { id: 'aae0d033-ae25-4e11-a982-6c3ef47467df', resultado: 'enviada', idExterno: 'NOT-001', detalleError: null },
      },
    },
  })
  @ApiId()
  @ApiResponse({ status: 502, description: 'Respuesta inválida o datos rechazados por el servicio', ...ejemploError(502, 'BAD_GATEWAY', 'Respuesta inválida del servicio de notificaciones.') })
  @ApiResponse({ status: 503, description: 'Servicio de notificaciones detenido', ...ejemploError(503, 'SERVICE_UNAVAILABLE', 'El servicio de notificaciones no está disponible. Intenta de nuevo.') })
  @ApiResponse({ status: 504, description: 'Sin respuesta en 5 segundos', ...ejemploError(504, 'GATEWAY_TIMEOUT', 'El servicio de notificaciones no respondió en 5 segundos.') })
  @Post()
  enviar(
    @Param('id', new ParseUUIDPipe({ exceptionFactory: () => new BadRequestException('El identificador no es válido') }))
    id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.notificaciones.enviar(id, usuario.id);
  }
}
