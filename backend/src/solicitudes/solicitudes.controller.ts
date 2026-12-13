import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { Roles } from '../auth/roles.decorator';
import { Rol } from '../common/catalogos';
import { Api400, Api401, Api403, ApiId } from '../common/swagger-respuestas';
import { COOKIE_AUTH } from '../swagger';
import type { UsuarioSesion } from '../auth/usuario-actual.decorator';
import { ActualizarSolicitudDto } from './dto/actualizar-solicitud.dto';
import { CrearSolicitudDto } from './dto/crear-solicitud.dto';
import { FiltrosSolicitudDto } from './dto/filtros-solicitud.dto';
import { SolicitudesService } from './solicitudes.service';

const uuid = new ParseUUIDPipe({ exceptionFactory: () => new BadRequestException('El identificador no es válido') });

const solicitudEjemplo = {
  id: '6cd191ff-1028-4d89-aa90-32657252bac6',
  codigo: 'SOL-001',
  titulo: 'Error de facturación',
  descripcion: 'El sistema de facturación está caído desde las 8:00 y no se pueden emitir facturas a clientes.',
  area: 'Tecnología',
  estado: 'Pendiente',
  prioridad: 'Alta',
  creadoPor: { id: 'd427864c-31d8-43af-807e-2137fa9c2e7a', nombre: 'Usuario Demo' },
  createdAt: '2026-12-13T16:09:15.328Z',
  updatedAt: '2026-12-13T16:09:15.328Z',
};
const analisisEjemplo = {
  id: 'a1b2c3d4-0000-4000-8000-000000000001',
  solicitudId: '6cd191ff-1028-4d89-aa90-32657252bac6',
  categoria: 'Incidente tecnológico',
  area: 'Tecnología',
  prioridad: 'Alta',
  impacto: 'Operación comercial',
  accionRecomendada: 'Revisar el servicio afectado',
  origen: 'simulado',
  modelo: null,
  createdAt: '2026-12-13T16:09:15.328Z',
};

@ApiTags('Solicitudes')
@ApiCookieAuth(COOKIE_AUTH)
@Api401()
@Controller('solicitudes')
export class SolicitudesController {
  constructor(private readonly solicitudes: SolicitudesService) {}

  @ApiOperation({ summary: 'Listar solicitudes', description: 'Filtros opcionales y paginación en servidor; más recientes primero. El total respeta los filtros.' })
  @ApiOkResponse({ schema: { example: { items: [solicitudEjemplo], total: 6, pagina: 1, porPagina: 10 } } })
  @Api400('Datos inválidos')
  @Get()
  listar(@Query() filtros: FiltrosSolicitudDto) {
    return this.solicitudes.listar(filtros);
  }

  @ApiOperation({ summary: 'Indicadores: total y pendientes', description: 'Globales, no dependen de los filtros.' })
  @ApiOkResponse({ schema: { example: { total: 6, pendientes: 3 } } })
  @Get('indicadores')
  indicadores() {
    return this.solicitudes.indicadores();
  }

  @ApiOperation({ summary: 'Detalle de una solicitud', description: 'Incluye el último análisis de IA y el historial de notificaciones.' })
  @ApiOkResponse({ schema: { example: { ...solicitudEjemplo, analisis: analisisEjemplo, notificaciones: [] } } })
  @ApiId()
  @Get(':id')
  detalle(@Param('id', uuid) id: string) {
    return this.solicitudes.detalle(id);
  }

  @ApiOperation({
    summary: 'Crear solicitud',
    description: 'Se crea en estado Pendiente con el usuario de la sesión como creador y genera el análisis simulado (solo sugerencia: no cambia la solicitud).',
  })
  @ApiCreatedResponse({ schema: { example: { ...solicitudEjemplo, analisis: analisisEjemplo, notificaciones: [] } } })
  @Api400()
  @Post()
  crear(@Body() dto: CrearSolicitudDto, @UsuarioActual() usuario: UsuarioSesion) {
    return this.solicitudes.crear(dto, usuario.id);
  }

  @ApiOperation({ summary: 'Editar solicitud', description: 'Solo se guardan los campos que cambian; sin cambios no se modifica updatedAt ni se registra historial.' })
  @ApiOkResponse({ schema: { example: { ...solicitudEjemplo, estado: 'En curso' } } })
  @Api400()
  @ApiId()
  @Patch(':id')
  actualizar(@Param('id', uuid) id: string, @Body() dto: ActualizarSolicitudDto, @UsuarioActual() usuario: UsuarioSesion) {
    return this.solicitudes.actualizar(id, dto, usuario.id);
  }

  @ApiOperation({ summary: 'Eliminar solicitud (solo admin)', description: 'Borra también su análisis y notificaciones; el historial de cambios se conserva.' })
  @ApiNoContentResponse({ description: 'Eliminada' })
  @ApiId()
  @Api403()
  @Roles(Rol.Admin)
  @Delete(':id')
  @HttpCode(204)
  async eliminar(@Param('id', uuid) id: string, @UsuarioActual() usuario: UsuarioSesion): Promise<void> {
    await this.solicitudes.eliminar(id, usuario.id);
  }

  @ApiOperation({ summary: 'Regenerar el análisis de IA (simulado)', description: 'Usa el título y la descripción actuales. No modifica la solicitud.' })
  @ApiCreatedResponse({ schema: { example: analisisEjemplo } })
  @ApiId()
  @Post(':id/analisis')
  reanalizar(@Param('id', uuid) id: string, @UsuarioActual() usuario: UsuarioSesion) {
    return this.solicitudes.reanalizar(id, usuario.id);
  }

  /** Traza de auditoría (solo lectura). */
  @ApiOperation({
    summary: 'Historial de cambios de una solicitud',
    description: 'Quién hizo qué y cuándo, más reciente primero. Funciona aunque la solicitud ya se haya eliminado.',
  })
  @ApiOkResponse({
    schema: {
      example: [
        {
          id: 'f0e1d2c3-0000-4000-8000-000000000002',
          accion: 'actualizada',
          codigo: 'SOL-001',
          usuario: { id: 'd427864c-31d8-43af-807e-2137fa9c2e7a', nombre: 'Usuario Demo' },
          cambios: { estado: { antes: 'Pendiente', despues: 'En curso' } },
          detalle: null,
          createdAt: '2026-12-13T17:05:47.000Z',
        },
      ],
    },
  })
  @ApiId()
  @Get(':id/historial')
  historial(@Param('id', uuid) id: string) {
    return this.solicitudes.historialDe(id);
  }
}
