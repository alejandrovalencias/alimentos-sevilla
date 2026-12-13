import { BadRequestException, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioSesion } from '../auth/usuario-actual.decorator';
import { NotificacionesService } from './notificaciones.service';

@Controller('solicitudes/:id/notificaciones')
export class NotificacionesController {
  constructor(private readonly notificaciones: NotificacionesService) {}

  @Post()
  enviar(
    @Param('id', new ParseUUIDPipe({ exceptionFactory: () => new BadRequestException('El identificador no es válido') }))
    id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.notificaciones.enviar(id, usuario.id);
  }
}
