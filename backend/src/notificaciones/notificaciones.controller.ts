import { BadRequestException, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { NotificacionesService } from './notificaciones.service';

@Controller('solicitudes/:id/notificaciones')
export class NotificacionesController {
  constructor(private readonly notificaciones: NotificacionesService) {}

  @Post()
  enviar(
    @Param('id', new ParseUUIDPipe({ exceptionFactory: () => new BadRequestException('El identificador no es válido') }))
    id: string,
  ) {
    return this.notificaciones.enviar(id);
  }
}
