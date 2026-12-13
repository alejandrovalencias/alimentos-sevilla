import { Transform } from 'class-transformer';
import { IsIn, IsString, Length } from 'class-validator';
import { Area, AREAS, Prioridad, PRIORIDADES } from '../../common/catalogos';

export const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CrearSolicitudDto {
  @Transform(recortar)
  @IsString({ message: 'El título es obligatorio' })
  @Length(3, 120, { message: 'El título debe tener entre 3 y 120 caracteres' })
  titulo!: string;

  @Transform(recortar)
  @IsString({ message: 'La descripción es obligatoria' })
  @Length(10, 2000, { message: 'La descripción debe tener entre 10 y 2000 caracteres' })
  descripcion!: string;

  @IsIn(AREAS, { message: `El área debe ser una de: ${AREAS.join(', ')}` })
  area!: Area;

  @IsIn(PRIORIDADES, { message: `La prioridad debe ser una de: ${PRIORIDADES.join(', ')}` })
  prioridad!: Prioridad;
}
