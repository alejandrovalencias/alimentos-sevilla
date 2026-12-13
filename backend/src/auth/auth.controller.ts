import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ApiCookieAuth, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Api400, Api401, ejemploError } from '../common/swagger-respuestas';
import { COOKIE_AUTH } from '../swagger';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import { COOKIE_SESION } from './auth.constants';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './public.decorator';
import { UsuarioActual } from './usuario-actual.decorator';
import type { UsuarioSesion } from './usuario-actual.decorator';

const OCHO_HORAS_MS = 8 * 60 * 60 * 1000;
const usuarioEjemplo = { usuario: { id: 'd427864c-31d8-43af-807e-2137fa9c2e7a', email: 'demo@sevilla.local', nombre: 'Usuario Demo', rol: 'admin' } };

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  private opcionesCookie(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.config.get('NODE_ENV') === 'production',
      path: '/',
    };
  }

  @ApiOperation({
    summary: 'Iniciar sesión',
    description: 'Valida las credenciales y deja la sesión en la cookie httpOnly `access_token` (8 h). Máximo 5 intentos por minuto por IP.',
  })
  @ApiOkResponse({ description: 'Sesión iniciada (Set-Cookie: access_token)', schema: { example: usuarioEjemplo } })
  @Api400()
  @ApiResponse({ status: 401, description: 'Email o contraseña incorrectos', ...ejemploError(401, 'UNAUTHORIZED', 'Credenciales inválidas') })
  @ApiResponse({
    status: 429,
    description: 'Demasiados intentos',
    ...ejemploError(429, 'TOO_MANY_REQUESTS', 'Demasiados intentos de inicio de sesión. Espera un minuto e inténtalo de nuevo.'),
  })
  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { usuario, token } = await this.auth.login(dto.email, dto.password);
    res.cookie(COOKIE_SESION, token, { ...this.opcionesCookie(), maxAge: OCHO_HORAS_MS });
    return { usuario };
  }

  @ApiOperation({ summary: 'Cerrar sesión', description: 'Borra la cookie de sesión.' })
  @ApiNoContentResponse({ description: 'Sesión cerrada' })
  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(COOKIE_SESION, this.opcionesCookie());
  }

  @ApiOperation({ summary: 'Usuario de la sesión actual' })
  @ApiCookieAuth(COOKIE_AUTH)
  @ApiOkResponse({ schema: { example: usuarioEjemplo } })
  @Api401()
  @Get('me')
  me(@UsuarioActual() usuario: UsuarioSesion) {
    return { usuario };
  }
}
