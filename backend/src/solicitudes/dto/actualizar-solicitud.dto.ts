import { IsIn, IsOptional } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { Estado, ESTADOS } from '../../common/catalogos';
import { CrearSolicitudDto } from './crear-solicitud.dto';

export class ActualizarSolicitudDto extends PartialType(CrearSolicitudDto) {
  @IsOptional()
  @IsIn(ESTADOS, { message: `El estado debe ser uno de: ${ESTADOS.join(', ')}` })
  estado?: Estado;
}
