import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface UsuarioSesion {
  id: string;
  email: string;
  nombre: string;
}

export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UsuarioSesion =>
    ctx.switchToHttp().getRequest<{ user: UsuarioSesion }>().user,
);
