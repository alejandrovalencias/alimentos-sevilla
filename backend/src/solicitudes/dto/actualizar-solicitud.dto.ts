import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsString, Length, ValidateIf } from 'class-validator';
import { Area, AREAS, Estado, ESTADOS, Prioridad, PRIORIDADES } from '../../common/catalogos';
import { recortar } from './crear-solicitud.dto';

/**
 * Todos los campos son opcionales, pero si vienen (incluido null) se validan.
 * Por eso se usa ValidateIf(v !== undefined) en lugar de IsOptional, que dejaría pasar null.
 */
const siViene = ValidateIf((_o, v) => v !== undefined);

export class ActualizarSolicitudDto {
  @ApiPropertyOptional({ example: 'Error de facturación', minLength: 3, maxLength: 120 })
  @siViene
  @Transform(recortar)
  @IsString({ message: 'El título debe ser texto' })
  @Length(3, 120, { message: 'El título debe tener entre 3 y 120 caracteres' })
  titulo?: string;

  @ApiPropertyOptional({ example: 'El sistema sigue caído', minLength: 10, maxLength: 2000 })
  @siViene
  @Transform(recortar)
  @IsString({ message: 'La descripción debe ser texto' })
  @Length(10, 2000, { message: 'La descripción debe tener entre 10 y 2000 caracteres' })
  descripcion?: string;

  @ApiPropertyOptional({ enum: AREAS })
  @siViene
  @IsIn(AREAS, { message: `El área debe ser una de: ${AREAS.join(', ')}` })
  area?: Area;

  @ApiPropertyOptional({ enum: PRIORIDADES })
  @siViene
  @IsIn(PRIORIDADES, { message: `La prioridad debe ser una de: ${PRIORIDADES.join(', ')}` })
  prioridad?: Prioridad;

  @ApiPropertyOptional({ enum: ESTADOS, example: 'En curso' })
  @siViene
  @IsIn(ESTADOS, { message: `El estado debe ser uno de: ${ESTADOS.join(', ')}` })
  estado?: Estado;
}
