import { SetMetadata } from '@nestjs/common';
import { Rol } from '../common/catalogos';

export const ROLES_REQUERIDOS = 'rolesRequeridos';
/** Restringe una ruta (o un controlador) a los roles indicados. */
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES_REQUERIDOS, roles);
