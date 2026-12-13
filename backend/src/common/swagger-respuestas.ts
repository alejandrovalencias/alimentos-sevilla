import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

/** Ejemplo del formato único de error de la API. */
export const ejemploError = (statusCode: number, error: string, message: string, detalles?: unknown) => ({
  schema: { example: { statusCode, error, message, ...(detalles ? { detalles } : {}) } },
});

export const Api400 = (message = 'Datos inválidos') =>
  ApiResponse({
    status: 400,
    description: 'Validación fallida (campos, longitudes, catálogos o campos no permitidos)',
    ...ejemploError(400, 'BAD_REQUEST', message, [{ campo: 'titulo', mensajes: ['El título debe tener entre 3 y 120 caracteres'] }]),
  });

export const Api401 = () =>
  ApiResponse({ status: 401, description: 'Sin sesión o sesión inválida', ...ejemploError(401, 'UNAUTHORIZED', 'Sesión no iniciada') });

export const Api403 = () =>
  ApiResponse({ status: 403, description: 'El rol del usuario no tiene permiso', ...ejemploError(403, 'FORBIDDEN', 'No tienes permiso para realizar esta acción') });

export const Api404 = () =>
  ApiResponse({ status: 404, description: 'La solicitud no existe', ...ejemploError(404, 'NOT_FOUND', 'Solicitud no encontrada') });

/** 400 (id no uuid) + 404 para rutas con :id. */
export const ApiId = () =>
  applyDecorators(
    ApiResponse({ status: 400, description: 'El id no es un uuid', ...ejemploError(400, 'BAD_REQUEST', 'El identificador no es válido') }),
    Api404(),
  );
