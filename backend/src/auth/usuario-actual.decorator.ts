import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Rol } from '../common/catalogos';

export interface UsuarioSesion {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
}

export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UsuarioSesion =>
    ctx.switchToHttp().getRequest<{ user: UsuarioSesion }>().user,
);
