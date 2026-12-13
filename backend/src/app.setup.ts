import { BadRequestException, INestApplication, ValidationError, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { configurarSwagger } from './swagger';

function aplanar(errores: ValidationError[], prefijo = ''): { campo: string; mensajes: string[] }[] {
  return errores.flatMap((e) => {
    const campo = prefijo ? `${prefijo}.${e.property}` : e.property;
    const mensajes = Object.entries(e.constraints ?? {}).map(([regla, msg]) =>
      regla === 'whitelistValidation' ? `El campo ${campo} no está permitido` : msg,
    );
    const propios = mensajes.length ? [{ campo, mensajes }] : [];
    return [...propios, ...aplanar(e.children ?? [], campo)];
  });
}

/** Configuración común a main.ts y a las pruebas e2e. */
export function configurarApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errores) =>
        new BadRequestException({
          message: 'Datos inválidos',
          detalles: aplanar(errores),
        }),
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  configurarSwagger(app);
}
