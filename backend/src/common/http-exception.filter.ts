import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

interface CuerpoError {
  statusCode: number;
  error: string;
  message: string;
  detalles?: unknown;
}

/**
 * Formato único de error: { statusCode, error, message, detalles? }.
 * Nunca devuelve trazas; los errores no controlados se registran en el servidor.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const r = exception.getResponse();
      const cuerpo: CuerpoError = {
        statusCode: status,
        error: HttpStatus[status] ?? 'Error',
        message: exception.message,
      };
      if (typeof r === 'object' && r !== null) {
        const o = r as Record<string, unknown>;
        if (typeof o.message === 'string') cuerpo.message = o.message;
        if (Array.isArray(o.message)) cuerpo.message = o.message.join('; ');
        if (o.detalles) cuerpo.detalles = o.detalles;
      }
      // Error del parser de JSON (cuerpo mal formado): mensaje propio, sin el texto interno del parser.
      if (status === 400 && !cuerpo.detalles && /JSON/i.test(cuerpo.message)) {
        cuerpo.message = 'El cuerpo de la petición no es un JSON válido';
      }
      res.status(status).json(cuerpo);
      return;
    }

    const nombre = exception instanceof Error ? exception.name : 'Desconocido';
    this.logger.error(`Error no controlado (${nombre})`, exception instanceof Error ? exception.stack : undefined);
    res.status(500).json({
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Error interno del servidor',
    });
  }
}
