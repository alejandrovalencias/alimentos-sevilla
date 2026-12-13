import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioSesion } from '../auth/usuario-actual.decorator';
import { ActualizarSolicitudDto } from './dto/actualizar-solicitud.dto';
import { CrearSolicitudDto } from './dto/crear-solicitud.dto';
import { FiltrosSolicitudDto } from './dto/filtros-solicitud.dto';
import { SolicitudesService } from './solicitudes.service';

const uuid = new ParseUUIDPipe({ exceptionFactory: () => new BadRequestException('El identificador no es válido') });

@Controller('solicitudes')
export class SolicitudesController {
  constructor(private readonly solicitudes: SolicitudesService) {}

  @Get()
  listar(@Query() filtros: FiltrosSolicitudDto) {
    return this.solicitudes.listar(filtros);
  }

  @Get('indicadores')
  indicadores() {
    return this.solicitudes.indicadores();
  }

  @Get(':id')
  detalle(@Param('id', uuid) id: string) {
    return this.solicitudes.detalle(id);
  }

  @Post()
  crear(@Body() dto: CrearSolicitudDto, @UsuarioActual() usuario: UsuarioSesion) {
    return this.solicitudes.crear(dto, usuario.id);
  }

  @Patch(':id')
  actualizar(@Param('id', uuid) id: string, @Body() dto: ActualizarSolicitudDto, @UsuarioActual() usuario: UsuarioSesion) {
    return this.solicitudes.actualizar(id, dto, usuario.id);
  }

  @Delete(':id')
  @HttpCode(204)
  async eliminar(@Param('id', uuid) id: string, @UsuarioActual() usuario: UsuarioSesion): Promise<void> {
    await this.solicitudes.eliminar(id, usuario.id);
  }

  @Post(':id/analisis')
  reanalizar(@Param('id', uuid) id: string, @UsuarioActual() usuario: UsuarioSesion) {
    return this.solicitudes.reanalizar(id, usuario.id);
  }

  /** Traza de auditoría (solo lectura). */
  @Get(':id/historial')
  historial(@Param('id', uuid) id: string) {
    return this.solicitudes.historialDe(id);
  }
}
