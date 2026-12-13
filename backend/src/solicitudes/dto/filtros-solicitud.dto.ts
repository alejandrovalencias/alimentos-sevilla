import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { Area, AREAS, Estado, ESTADOS, Prioridad, PRIORIDADES } from '../../common/catalogos';

export class FiltrosSolicitudDto {
  @IsOptional()
  @IsIn(ESTADOS, { message: `El estado debe ser uno de: ${ESTADOS.join(', ')}` })
  estado?: Estado;

  @IsOptional()
  @IsIn(PRIORIDADES, { message: `La prioridad debe ser una de: ${PRIORIDADES.join(', ')}` })
  prioridad?: Prioridad;

  @IsOptional()
  @IsIn(AREAS, { message: `El área debe ser una de: ${AREAS.join(', ')}` })
  area?: Area;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página debe ser 1 o mayor' })
  pagina: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El tamaño de página debe ser un número entero' })
  @Min(1, { message: 'El tamaño de página debe estar entre 1 y 100' })
  @Max(100, { message: 'El tamaño de página debe estar entre 1 y 100' })
  porPagina: number = 10;
}
