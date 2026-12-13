import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import { COOKIE_SESION } from './auth.constants';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './public.decorator';
import { UsuarioActual } from './usuario-actual.decorator';
import type { UsuarioSesion } from './usuario-actual.decorator';

const OCHO_HORAS_MS = 8 * 60 * 60 * 1000;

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

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { usuario, token } = await this.auth.login(dto.email, dto.password);
    res.cookie(COOKIE_SESION, token, { ...this.opcionesCookie(), maxAge: OCHO_HORAS_MS });
    return { usuario };
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(COOKIE_SESION, this.opcionesCookie());
  }

  @Get('me')
  me(@UsuarioActual() usuario: UsuarioSesion) {
    return { usuario };
  }
}
