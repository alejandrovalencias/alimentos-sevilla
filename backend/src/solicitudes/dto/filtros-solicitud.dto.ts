import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { Area, AREAS, Estado, ESTADOS, Prioridad, PRIORIDADES } from '../../common/catalogos';
import { PaginacionDto } from '../../common/paginacion.dto';

export class FiltrosSolicitudDto extends PaginacionDto {
  @ApiPropertyOptional({ enum: ESTADOS })
  @IsOptional()
  @IsIn(ESTADOS, { message: `El estado debe ser uno de: ${ESTADOS.join(', ')}` })
  estado?: Estado;

  @ApiPropertyOptional({ enum: PRIORIDADES })
  @IsOptional()
  @IsIn(PRIORIDADES, { message: `La prioridad debe ser una de: ${PRIORIDADES.join(', ')}` })
  prioridad?: Prioridad;

  @ApiPropertyOptional({ enum: AREAS })
  @IsOptional()
  @IsIn(AREAS, { message: `El área debe ser una de: ${AREAS.join(', ')}` })
  area?: Area;
}
