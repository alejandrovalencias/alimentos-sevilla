import { Transform } from 'class-transformer';
import { IsIn, IsString, Length, ValidateIf } from 'class-validator';
import { Area, AREAS, Estado, ESTADOS, Prioridad, PRIORIDADES } from '../../common/catalogos';
import { recortar } from './crear-solicitud.dto';

/**
 * Todos los campos son opcionales, pero si vienen (incluido null) se validan.
 * Por eso se usa ValidateIf(v !== undefined) en lugar de IsOptional, que dejaría pasar null.
 */
const siViene = ValidateIf((_o, v) => v !== undefined);

export class ActualizarSolicitudDto {
  @siViene
  @Transform(recortar)
  @IsString({ message: 'El título debe ser texto' })
  @Length(3, 120, { message: 'El título debe tener entre 3 y 120 caracteres' })
  titulo?: string;

  @siViene
  @Transform(recortar)
  @IsString({ message: 'La descripción debe ser texto' })
  @Length(10, 2000, { message: 'La descripción debe tener entre 10 y 2000 caracteres' })
  descripcion?: string;

  @siViene
  @IsIn(AREAS, { message: `El área debe ser una de: ${AREAS.join(', ')}` })
  area?: Area;

  @siViene
  @IsIn(PRIORIDADES, { message: `La prioridad debe ser una de: ${PRIORIDADES.join(', ')}` })
  prioridad?: Prioridad;

  @siViene
  @IsIn(ESTADOS, { message: `El estado debe ser uno de: ${ESTADOS.join(', ')}` })
  estado?: Estado;
}
