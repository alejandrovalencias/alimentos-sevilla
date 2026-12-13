import { Controller, Get, Query } from '@nestjs/common';
import { FiltrosNotificacionDto } from './dto/filtros-notificacion.dto';
import { NotificacionesConsultaService } from './notificaciones-consulta.service';

/** Solo lectura: listado e indicadores de las notificaciones guardadas. */
@Controller('notificaciones')
export class NotificacionesConsultaController {
  constructor(private readonly consulta: NotificacionesConsultaService) {}

  @Get()
  listar(@Query() filtros: FiltrosNotificacionDto) {
    return this.consulta.listar(filtros);
  }

  @Get('indicadores')
  indicadores() {
    return this.consulta.indicadores();
  }
}
