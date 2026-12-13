import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginacionDto } from '../../common/paginacion.dto';
import type { ResultadoNotificacion } from '../notificacion.entity';

export const RESULTADOS: ResultadoNotificacion[] = ['enviada', 'fallida'];

export class FiltrosNotificacionDto extends PaginacionDto {
  @ApiPropertyOptional({ enum: RESULTADOS })
  @IsOptional()
  @IsIn(RESULTADOS, { message: 'El resultado debe ser uno de: enviada, fallida' })
  resultado?: ResultadoNotificacion;
}
