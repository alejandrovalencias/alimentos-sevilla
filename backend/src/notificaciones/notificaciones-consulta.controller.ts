import { Controller, Get, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Api400, Api401 } from '../common/swagger-respuestas';
import { COOKIE_AUTH } from '../swagger';
import { FiltrosNotificacionDto } from './dto/filtros-notificacion.dto';
import { NotificacionesConsultaService } from './notificaciones-consulta.service';

/** Solo lectura: listado e indicadores de las notificaciones guardadas. */
@ApiTags('Notificaciones')
@ApiCookieAuth(COOKIE_AUTH)
@Api401()
@Controller('notificaciones')
export class NotificacionesConsultaController {
  constructor(private readonly consulta: NotificacionesConsultaService) {}

  @ApiOperation({ summary: 'Listar notificaciones guardadas', description: 'Solo lectura. Intentos enviados y fallidos, más recientes primero, con datos de su solicitud.' })
  @ApiOkResponse({
    schema: {
      example: {
        items: [
          {
            id: 'aae0d033-ae25-4e11-a982-6c3ef47467df',
            resultado: 'enviada',
            idExterno: 'NOT-001',
            detalleError: null,
            createdAt: '2026-12-13T17:20:00.000Z',
            solicitud: { id: '6cd191ff-1028-4d89-aa90-32657252bac6', codigo: 'SOL-001', titulo: 'Error de facturación', prioridad: 'Alta', estado: 'Pendiente' },
          },
        ],
        total: 1,
        pagina: 1,
        porPagina: 10,
      },
    },
  })
  @Api400()
  @Get()
  listar(@Query() filtros: FiltrosNotificacionDto) {
    return this.consulta.listar(filtros);
  }

  @ApiOperation({ summary: 'Indicadores de notificaciones' })
  @ApiOkResponse({ schema: { example: { total: 3, enviadas: 2, fallidas: 1 } } })
  @Get('indicadores')
  indicadores() {
    return this.consulta.indicadores();
  }
}
