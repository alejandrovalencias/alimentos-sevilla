import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { COOKIE_SESION } from './auth.constants';
import { ES_PUBLICA } from './public.decorator';
import { UsuarioSesion } from './usuario-actual.decorator';

/** Guard global: toda ruta exige un JWT válido en la cookie, salvo las @Public(). */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const publica = this.reflector.getAllAndOverride<boolean>(ES_PUBLICA, [ctx.getHandler(), ctx.getClass()]);
    if (publica) return true;

    const req = ctx.switchToHttp().getRequest<Request & { user?: UsuarioSesion }>();
    const token = (req.cookies as Record<string, string> | undefined)?.[COOKIE_SESION];
    if (!token) throw new UnauthorizedException('Sesión no iniciada');
    try {
      const p = await this.jwt.verifyAsync<{ sub: string; email: string; nombre: string }>(token);
      req.user = { id: p.sub, email: p.email, nombre: p.nombre };
      return true;
    } catch {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }
  }
}
