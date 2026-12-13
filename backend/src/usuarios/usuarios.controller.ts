import { BadRequestException, Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiCookieAuth, ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator';
import { Rol } from '../common/catalogos';
import { Api400, Api401, Api403, ejemploError } from '../common/swagger-respuestas';
import { COOKIE_AUTH } from '../swagger';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';
import { CrearUsuarioDto } from './dto/crear-usuario.dto';
import { UsuariosService } from './usuarios.service';

const ejemplo = { id: 'b1c2d3e4-0000-4000-8000-000000000003', email: 'operador@sevilla.local', nombre: 'Operador de planta', rol: 'usuario', createdAt: '2026-12-13T20:10:00.000Z' };

/** Gestión de usuarios: solo administradores. */
@ApiTags('Usuarios')
@ApiCookieAuth(COOKIE_AUTH)
@Api401()
@Api403()
@Roles(Rol.Admin)
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuarios: UsuariosService) {}

  @ApiOperation({ summary: 'Listar usuarios (solo admin)', description: 'Nunca incluye contraseñas ni hashes.' })
  @ApiOkResponse({ schema: { example: [ejemplo] } })
  @Get()
  listar() {
    return this.usuarios.listar();
  }

  @ApiOperation({ summary: 'Crear usuario (solo admin)', description: 'La contraseña se guarda cifrada con bcrypt. Email único.' })
  @ApiCreatedResponse({ schema: { example: ejemplo } })
  @Api400()
  @ApiResponse({ status: 409, description: 'Email ya registrado', ...ejemploError(409, 'CONFLICT', 'Ya existe un usuario con ese email') })
  @Post()
  crear(@Body() dto: CrearUsuarioDto) {
    return this.usuarios.crear(dto);
  }

  @ApiOperation({
    summary: 'Cambiar la contraseña de un usuario (solo admin)',
    description: 'Para cuando el usuario la pierde o se ve comprometida. Se guarda con bcrypt; la anterior deja de servir.',
  })
  @ApiNoContentResponse({ description: 'Contraseña actualizada' })
  @Api400()
  @ApiResponse({ status: 404, description: 'El usuario no existe', ...ejemploError(404, 'NOT_FOUND', 'Usuario no encontrado') })
  @Patch(':id/password')
  @HttpCode(204)
  async cambiarPassword(
    @Param('id', new ParseUUIDPipe({ exceptionFactory: () => new BadRequestException('El identificador no es válido') })) id: string,
    @Body() dto: CambiarPasswordDto,
  ): Promise<void> {
    await this.usuarios.cambiarPassword(id, dto.password);
  }
}
